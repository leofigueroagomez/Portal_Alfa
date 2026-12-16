import "server-only";

/**
 * Aviso por correo de cada prospecto que llega por el sitio público
 * (formulario de diagnóstico, modales de cotización y simulador de audio).
 *
 * El portal ya no está en línea, así que la tabla `leads` deja de tener quien
 * la revise: este correo es el aviso inmediato y, si la base falla, el único
 * registro del prospecto. Destinatarios: LEAD_NOTIFY_TO (lista separada por
 * comas), si no VIGIA_BRIEF_TO, si no leo@alfait.com.mx.
 */
export type LeadNotice = {
  origin: string;
  name: string;
  phone: string;
  email?: string | null;
  customerType?: string | null;
  company?: string | null;
  service?: string | null;
  interest?: string | null;
  budgetRange?: string | null;
  timeline?: string | null;
  message?: string | null;
  landingPage?: string | null;
  referrer?: string | null;
  campaign?: string | null;
  /** false cuando no se pudo guardar en la base: el correo es el único registro. */
  stored: boolean;
};

export function getLeadNotifyRecipients() {
  return (process.env.LEAD_NOTIFY_TO || process.env.VIGIA_BRIEF_TO || "leo@alfait.com.mx")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

/** Número de WhatsApp (solo dígitos, con 52) a partir de lo que escribió el prospecto. */
export function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `52${digits}`;
  if (digits.length === 12 && digits.startsWith("52")) return digits;
  if (digits.length === 13 && digits.startsWith("521")) return `52${digits.slice(3)}`;
  return digits.length >= 10 ? digits : null;
}

export async function notifyNewLead(notice: LeadNotice): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "ALFA IT <direccion@alfait.com.mx>";
  const to = getLeadNotifyRecipients();

  if (!apiKey || to.length === 0) return false;

  const firstName = notice.name.trim().split(/\s+/)[0] || "";
  const waNumber = toWhatsAppNumber(notice.phone);
  const waText = `Hola${firstName ? ` ${firstName}` : ""}, te escribo de ALFA por la solicitud que dejaste en nuestro sitio.`;
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`
    : null;

  const rows: Array<[string, string | null | undefined]> = [
    ["Nombre", notice.name],
    ["Teléfono", notice.phone],
    ["Correo", notice.email],
    ["Tipo de proyecto", notice.customerType],
    ["Empresa o residencia", notice.company],
    ["Qué busca", notice.service],
    ["Interés", notice.interest],
    ["Tamaño", notice.budgetRange],
    ["Plazo", notice.timeline],
    ["Página de entrada", notice.landingPage],
    ["Llegó desde", notice.referrer],
    ["Campaña", notice.campaign],
  ];
  const filledRows = rows.filter(([, value]) => value && String(value).trim());

  const warning = notice.stored
    ? ""
    : `<div style="margin:0 0 20px 0;padding:12px 16px;border-radius:12px;background:#FDECEE;color:#9E1B32;font-size:14px;line-height:1.5;"><strong>No se pudo guardar en la base.</strong> Este correo es el único registro de este prospecto.</div>`;

  const tableRows = filledRows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#77797F;font-size:13px;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td><td style="padding:6px 0;font-size:14px;color:#111111;">${escapeHtml(String(value))}</td></tr>`
    )
    .join("");

  const messageBlock = notice.message?.trim()
    ? `<div style="margin-top:20px;padding:16px;border-radius:12px;background:#F7F6F3;font-size:14px;line-height:1.6;color:#33353B;white-space:pre-wrap;">${escapeHtml(notice.message.trim())}</div>`
    : "";

  const button = waUrl
    ? `<a href="${escapeHtml(waUrl)}" style="display:inline-block;margin-top:24px;padding:12px 22px;border-radius:999px;background:#9E1B32;color:#FFFFFF;font-size:14px;font-weight:600;text-decoration:none;">Responder por WhatsApp</a>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="es">
  <head><meta charset="utf-8"></head>
  <body style="margin:0;padding:32px 16px;background:#F7F6F3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111111;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E3DD;border-radius:16px;overflow:hidden;">
      <div style="padding:28px 32px 0 32px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#9E1B32;">${escapeHtml(notice.origin)}</div>
        <h1 style="margin:12px 0 20px 0;font-size:22px;font-weight:600;">Nuevo prospecto: ${escapeHtml(notice.name)}</h1>
      </div>
      <div style="padding:0 32px 32px 32px;">
        ${warning}
        <table style="border-collapse:collapse;width:100%;">${tableRows}</table>
        ${messageBlock}
        ${button}
      </div>
    </div>
  </body>
</html>`;

  const text = [
    `Nuevo prospecto (${notice.origin})`,
    notice.stored ? "" : "AVISO: no se pudo guardar en la base; este correo es el único registro.",
    ...filledRows.map(([label, value]) => `${label}: ${value}`),
    notice.message?.trim() ? `\nMensaje:\n${notice.message.trim()}` : "",
    waUrl ? `\nResponder por WhatsApp: ${waUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        ...(notice.email ? { reply_to: notice.email } : {}),
        subject: `Nuevo prospecto: ${notice.name.slice(0, 60)} · ${notice.origin}`,
        html,
        text,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });

    return response.ok;
  } catch {
    return false;
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
