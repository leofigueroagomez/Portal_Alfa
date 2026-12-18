import { NextResponse } from "next/server";
import {
  checkBasicRateLimit,
  createRequestId,
  getClientIp,
  logApiError,
} from "@/lib/apiAuth";
import {
  isTurnstileEnforced,
  readTurnstileToken,
  verifyTurnstileToken,
} from "@/lib/turnstile";
import { notifyNewLead, type LeadNotice } from "@/lib/leadNotification";
import { createSupabaseAdminClient } from "@/services/supabaseAdmin";

export const dynamic = "force-dynamic";

const allowedCustomerTypes = [
  "residencial",
  "arquitecto_interiorista",
  "comercial",
  "corporativo",
  "industrial",
];

const allowedInterests = [
  "Iluminación y persianas (Lutron / Shelly)",
  "Iluminación arquitectónica",
  "Audio de referencia y video profesional",
  "Audio, video y teatro en casa (Sonos)",
  "Audio y video",
  "Audio de referencia",
  "Redes e infraestructura de alta velocidad",
  "Redes, WiFi y Cableado (Ubiquiti UniFi)",
  "Redes e infraestructura",
  "CCTV y seguridad electrónica",
  "Videovigilancia y CCTV (Hikvision)",
  "Videovigilancia y CCTV (Tiandy)",
  "CCTV y seguridad",
  "Control de acceso y automatización",
  "Control de acceso",
  "Automatización",
  "Integración y automatización premium",
  "Robótica de servicio e industrial",
  "Proyecto integral llave en mano",
  "Proyecto integral",
  "Soporte y póliza ALFA OS",
  "Soporte",
  "Alianza para despacho / Arquitectura",
  "Alianza arquitectos",
  "Otro",
];

const allowedBudgetRanges = [
  "Menos de $50,000",
  "Menos de $150,000",
  "$50,000 – $150,000",
  "$150,000 – $500,000",
  "$500,000 – $1,500,000",
  "Más de $500,000",
  "Más de $1,500,000",
  "Aún no lo sé",
];

const allowedTimelines = [
  "Lo antes posible",
  "Este mes",
  "1 a 3 meses",
  "Solo estoy explorando",
];

const allowedSources = [
  "Landing Web",
  "Referido",
  "LinkedIn",
  "Google",
  "Prospectación Directa",
  "Cliente Existente",
  "pagina_web_alfa_high_end_services",
];

function normalizeSource(value: string) {
  return value === "pagina_web_alfa_high_end_services" ? "Landing Web" : value;
}

export async function POST(request: Request) {
  const requestId = createRequestId();
  const clientIp = getClientIp(request);

  if (!checkBasicRateLimit(`lead-submit:${clientIp}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Demasiadas solicitudes. Intenta de nuevo más tarde.", requestId },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);

  // Honeypot anti-bot check
  const honeypot = String(body?.hp_website || body?.website_url || "").trim();
  if (honeypot) {
    return NextResponse.json({ ok: true, stored: false });
  }

  // Cloudflare Turnstile verification if configured in production
  if (isTurnstileEnforced()) {
    const turnstileToken = readTurnstileToken(body);

    if (!turnstileToken) {
      return NextResponse.json(
        { error: "Verificación de seguridad requerida.", requestId },
        { status: 400 }
      );
    }

    const isHuman = await verifyTurnstileToken(turnstileToken, clientIp);
    if (!isHuman) {
      return NextResponse.json(
        { error: "Falló la verificación de seguridad.", requestId },
        { status: 400 }
      );
    }
  }

  const rawAttribution =
    body?.attribution && typeof body.attribution === "object"
      ? body.attribution
      : {};

  const attribution = {
    utm_source: String(rawAttribution.utm_source || "").trim().slice(0, 100) || undefined,
    utm_medium: String(rawAttribution.utm_medium || "").trim().slice(0, 100) || undefined,
    utm_campaign: String(rawAttribution.utm_campaign || "").trim().slice(0, 150) || undefined,
    utm_term: String(rawAttribution.utm_term || "").trim().slice(0, 150) || undefined,
    utm_content: String(rawAttribution.utm_content || "").trim().slice(0, 150) || undefined,
    gclid: String(rawAttribution.gclid || "").trim().slice(0, 150) || undefined,
    fbclid: String(rawAttribution.fbclid || "").trim().slice(0, 150) || undefined,
    referrer: String(rawAttribution.referrer || "").trim().slice(0, 500) || undefined,
    landing_page: String(rawAttribution.landing_page || "").trim().slice(0, 500) || undefined,
  };

  const lead = {
    name: String(body?.name || "").trim().slice(0, 120),
    customerType: String(body?.customerType || "").trim().slice(0, 50),
    company: String(body?.company || "").trim().slice(0, 120),
    phone: String(body?.phone || "").trim().slice(0, 30),
    email: String(body?.email || "").trim().slice(0, 160),
    service: String(body?.service || "").trim().slice(0, 200),
    message: String(body?.message || "").trim().slice(0, 2000),
    interest: String(body?.interest || "").trim().slice(0, 100),
    budgetRange: String(body?.budgetRange || "").trim().slice(0, 100),
    timeline: String(body?.timeline || "").trim().slice(0, 100),
    source: normalizeSource(String(body?.source || "Landing Web").trim().slice(0, 100)),
    status: String(body?.status || "nuevo").trim(),
    attribution,
  };

  if (!lead.name || !lead.phone || !lead.service) {
    return NextResponse.json(
      { error: "Nombre, telefono y objetivo son requeridos" },
      { status: 400 }
    );
  }

  if (!allowedCustomerTypes.includes(lead.customerType)) {
    return NextResponse.json(
      { error: "Tipo de proyecto invalido" },
      { status: 400 }
    );
  }

  // Un interes que no esta en la lista no es razon para perder un prospecto:
  // los modales de marcas y portafolio mandan textos propios (marca o
  // categoria del caso) que antes se rechazaban con 400. Se guarda en el
  // mensaje y la columna queda vacia.
  if (lead.interest && !allowedInterests.includes(lead.interest)) {
    lead.message = [`[Interés: ${lead.interest}]`, lead.message].filter(Boolean).join("\n").slice(0, 2000);
    lead.interest = "";
  }

  if (
    (lead.budgetRange && !allowedBudgetRanges.includes(lead.budgetRange)) ||
    (lead.timeline && !allowedTimelines.includes(lead.timeline))
  ) {
    return NextResponse.json(
      { error: "Datos de calificacion invalidos" },
      { status: 400 }
    );
  }

  if (
    !allowedSources.includes(lead.source) ||
    lead.status !== "nuevo"
  ) {
    return NextResponse.json({ error: "Payload invalido" }, { status: 400 });
  }

  const notice: Omit<LeadNotice, "stored"> = {
    origin: "Formulario del sitio",
    name: lead.name,
    phone: lead.phone,
    customerType:
      lead.customerType === "arquitecto_interiorista"
        ? "Despacho de arquitectura / interiorismo"
        : lead.customerType,
    company: lead.company || null,
    service: lead.service,
    interest: lead.interest || null,
    budgetRange: lead.budgetRange || null,
    timeline: lead.timeline || null,
    message: lead.message || null,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) ? lead.email : null,
    // Los modales de cotizacion no mandan atribucion: la pagina de donde se
    // envio sale del Referer.
    landingPage:
      attribution.landing_page || request.headers.get("referer")?.slice(0, 500) || null,
    referrer: attribution.referrer || null,
    campaign:
      [attribution.utm_source, attribution.utm_medium, attribution.utm_campaign]
        .filter(Boolean)
        .join(" / ") || (attribution.gclid ? "Google Ads (gclid)" : null),
  };

  let stored = false;

  try {
    const supabase = createSupabaseAdminClient();
    // leads_customer_type_check no acepta "arquitecto_interiorista": antes el
    // INSERT fallaba y el prospecto del despacho se perdia. Se guarda como
    // residencial y el tipo real queda en el mensaje y en raw_payload.
    const isArchitect = lead.customerType === "arquitecto_interiorista";
    const baseInsert = {
      name: lead.name,
      customer_type: isArchitect ? "residencial" : lead.customerType,
      company: lead.company || null,
      phone: lead.phone,
      service: lead.service,
      message:
        [isArchitect ? "[Despacho de arquitectura / interiorismo]" : "", lead.message]
          .filter(Boolean)
          .join("\n") || null,
      source: lead.source,
      status: lead.status,
      raw_payload: lead,
    };

    const { error } = await supabase.from("leads").insert({
      ...baseInsert,
      interest: lead.interest || null,
      budget_range: lead.budgetRange || null,
      timeline: lead.timeline || null,
    });

    if (error) {
      const missingColumn =
        error.code === "42703" ||
        error.code === "PGRST204" ||
        error.message.toLowerCase().includes("budget_range") ||
        error.message.toLowerCase().includes("interest") ||
        error.message.toLowerCase().includes("timeline");

      if (!missingColumn) throw error;

      const { error: fallbackError } = await supabase
        .from("leads")
        .insert(baseInsert);

      if (fallbackError) throw fallbackError;
    }

    stored = true;
  } catch (error) {
    logApiError(requestId, "lead persistence failed", error);
  }

  // El correo avisa de cada prospecto y, si la base fallo, es su unico
  // registro. Solo se responde exito si al menos uno de los dos salio: el
  // visitante nunca ve "enviado" por un prospecto que se perdio.
  const notified = await notifyNewLead({ ...notice, stored });

  if (!notified) {
    logApiError(requestId, "lead notification email failed", new Error(stored ? "stored, not notified" : "not stored, not notified"));
  }

  if (!stored && !notified) {
    return NextResponse.json(
      {
        error: "No pudimos enviar tu solicitud. Escríbenos por WhatsApp al 33 1857 4884 y te atendemos de inmediato.",
        requestId,
      },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true, stored, notified });
}
