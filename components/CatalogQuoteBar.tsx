"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Minus,
  Phone,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import TurnstileWidget, {
  TURNSTILE_PENDING_MESSAGE,
  useTurnstile,
} from "@/components/TurnstileWidget";
import WhatsAppLeadButton from "@/components/WhatsAppLeadButton";
import { trackEvent } from "@/lib/analytics";
import { brandLeadInterest } from "@/lib/catalogBrandUi";
import { useCatalogQuoteList } from "@/lib/catalogQuoteList";
import { getStoredAttribution } from "@/lib/utmTracking";

type Props = {
  /** Eleva la barra flotante en móvil cuando la vista tiene barra sticky de producto. */
  offsetForMobileSticky?: boolean;
};

type ScopeOption = "instalacion" | "suministro";

export default function CatalogQuoteBar({ offsetForMobileSticky = false }: Props) {
  const { items, totalModels, totalUnits, updateQty, removeItem, clear } =
    useCatalogQuoteList();
  const [isOpen, setIsOpen] = useState(false);
  const [scope, setScope] = useState<ScopeOption>("instalacion");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [showOptional, setShowOptional] = useState(false);
  const [company, setCompany] = useState("");
  const [customerType, setCustomerType] = useState("residencial");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const turnstile = useTurnstile();

  if (totalModels === 0 && !isOpen) {
    return null;
  }

  const scopeLabel =
    scope === "instalacion"
      ? "Equipo + instalación en Guadalajara / ZMG"
      : "Solo suministro de equipo";

  const formattedLines = items
    .map(
      (i) =>
        `• ${i.qty}x ${i.brand_name} ${i.model}${i.sku && i.sku !== i.model ? ` (SKU: ${i.sku})` : ""}`
    )
    .join("\n");

  const primaryBrandSlug =
    items.length > 0 && items.every((i) => i.brand_slug === items[0].brand_slug)
      ? items[0].brand_slug
      : "multi";

  const whatsappText = encodeURIComponent(
    `Hola ALFA, me interesa cotizar la siguiente lista de equipos (${scopeLabel}):\n\n${formattedLines}`
  );
  const whatsappUrl = `https://wa.me/523318574884?text=${whatsappText}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErrorMsg("Ingresa tu nombre y número de WhatsApp o teléfono.");
      return;
    }

    if (items.length === 0) {
      setErrorMsg("Agrega al menos un equipo a tu lista.");
      return;
    }

    if (turnstile.pending) {
      setErrorMsg(TURNSTILE_PENDING_MESSAGE);
      return;
    }

    setLoading(true);
    setErrorMsg("");

    const interest =
      primaryBrandSlug === "multi"
        ? "Proyecto integral llave en mano"
        : brandLeadInterest(primaryBrandSlug);

    const brandSummary = Array.from(new Set(items.map((i) => i.brand_name))).join(" / ");
    const serviceLabel = `Lista de Cotización (${totalModels} modelos · ${totalUnits} pzas): ${brandSummary}`;

    const fullMessage = [
      `Modalidad: ${scopeLabel}`,
      `Equipos solicitados:\n${formattedLines}`,
      notes.trim() ? `Notas adicionales: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          company: company.trim() || undefined,
          customerType,
          service: serviceLabel,
          interest,
          message: fullMessage,
          source: "Landing Web",
          status: "nuevo",
          attribution: getStoredAttribution(),
          turnstileToken: turnstile.token,
        }),
      });

      turnstile.reset();

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          data?.error || "No se pudo enviar la solicitud. Intenta de nuevo."
        );
      }

      trackEvent("generate_lead", {
        service: serviceLabel,
        interest,
        customer_type: customerType,
        placement: "catalog_quote_list",
        items_count: totalModels,
        units_count: totalUnits,
      });

      setSuccess(true);
      clear();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al procesar tu solicitud."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {totalModels > 0 && !isOpen && (
        <div
          className={`fixed inset-x-4 z-40 mx-auto max-w-2xl transition-all ${
            offsetForMobileSticky ? "bottom-[82px] md:bottom-5" : "bottom-5"
          }`}
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#141418]/95 px-4 py-3 text-white shadow-2xl shadow-black/60 backdrop-blur-xl">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#9E1B32]/20 border border-[#9E1B32]/40 text-[#E07A8B]">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  Lista de proyecto · {totalModels}{" "}
                  {totalModels === 1 ? "modelo" : "modelos"} ({totalUnits}{" "}
                  {totalUnits === 1 ? "pza" : "pzas"})
                </p>
                <p className="text-[11px] text-zinc-400 truncate">
                  Cotiza todos tus equipos en una sola solicitud
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                setErrorMsg("");
                setIsOpen(true);
              }}
              className="shrink-0 rounded-xl bg-[#9E1B32] hover:bg-[#B91C3C] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition shadow-md shadow-[#9E1B32]/25"
            >
              Revisar y cotizar
            </button>
          </div>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative flex max-h-[90vh] w-full max-w-xl flex-col rounded-2xl border border-white/15 bg-[#141418] text-white shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E07A8B]">
                  Especificación de Proyecto
                </span>
                <h3 className="mt-1 text-xl font-bold font-serif text-white">
                  Tu Lista de Cotización
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar lista de cotización"
                className="rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto px-6 py-5 space-y-5">
              {success ? (
                <div className="py-8 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1F7A4D]/20 text-[#8CE0B6] border border-[#1F7A4D]/40">
                    <Check className="h-7 w-7" />
                  </div>
                  <h4 className="text-2xl font-bold font-serif text-white">
                    Lista Recibida
                  </h4>
                  <p className="text-sm text-zinc-400 max-w-sm mx-auto font-light">
                    Un ingeniero de ALFA revisará la compatibilidad de tus equipos y
                    te enviará la cotización formal en menos de 2 horas hábiles.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setSuccess(false);
                    }}
                    className="mt-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition"
                  >
                    Cerrar
                  </button>
                </div>
              ) : (
                <>
                  {/* Items list */}
                  <div className="space-y-2.5">
                    {items.map((item) => (
                      <div
                        key={item.slug}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.model}
                              referrerPolicy="no-referrer"
                              className="h-11 w-11 shrink-0 rounded-lg bg-black/50 object-contain p-1 border border-white/10"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-black/50 text-[10px] text-zinc-500 border border-white/10">
                              ALFA
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-wider text-[#E07A8B] font-semibold">
                              {item.brand_name}
                            </p>
                            <p className="text-xs font-semibold text-white truncate">
                              {item.model}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateQty(item.slug, item.qty - 1)}
                            aria-label={`Disminuir cantidad de ${item.model}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white transition"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold text-white">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.slug, item.qty + 1)}
                            aria-label={`Aumentar cantidad de ${item.model}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white transition"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.slug)}
                            aria-label={`Quitar ${item.model}`}
                            className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-950/60 hover:text-red-300 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Scope quick toggle */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                      ¿Qué necesitas?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setScope("instalacion")}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                          scope === "instalacion"
                            ? "border-[#9E1B32] bg-[#9E1B32]/20 text-white"
                            : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                        }`}
                      >
                        Equipo + instalación (ZMG)
                      </button>
                      <button
                        type="button"
                        onClick={() => setScope("suministro")}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                          scope === "suministro"
                            ? "border-[#9E1B32] bg-[#9E1B32]/20 text-white"
                            : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                        }`}
                      >
                        Solo suministro de equipo
                      </button>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="rounded-xl bg-red-950/60 border border-red-800/60 p-3 text-xs text-red-300">
                      {errorMsg}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                          Nombre *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Ej. Carlos Morales"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#9E1B32] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                          WhatsApp / Teléfono *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="Ej. 33 1234 5678"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#9E1B32] transition"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowOptional((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition"
                    >
                      {showOptional ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                      {showOptional
                        ? "Ocultar detalles opcionales"
                        : "Agregar empresa, tipo de proyecto o notas (opcional)"}
                    </button>

                    {showOptional && (
                      <div className="space-y-3 pt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                              Tipo de proyecto
                            </label>
                            <select
                              value={customerType}
                              onChange={(e) => setCustomerType(e.target.value)}
                              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#9E1B32] transition"
                            >
                              <option value="residencial" className="bg-[#141418]">
                                Residencial
                              </option>
                              <option
                                value="arquitecto_interiorista"
                                className="bg-[#141418]"
                              >
                                Arquitecto / Interiorista
                              </option>
                              <option value="comercial" className="bg-[#141418]">
                                Comercial / Restaurante
                              </option>
                              <option value="corporativo" className="bg-[#141418]">
                                Corporativo
                              </option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                              Empresa o despacho
                            </label>
                            <input
                              type="text"
                              placeholder="Opcional"
                              value={company}
                              onChange={(e) => setCompany(e.target.value)}
                              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#9E1B32] transition"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                            Comentarios
                          </label>
                          <textarea
                            rows={2}
                            placeholder="Ej. Casa en obra nueva en Zapopan, fecha estimada..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#9E1B32] transition resize-none"
                          />
                        </div>
                      </div>
                    )}

                    <TurnstileWidget {...turnstile.widgetProps} theme="dark" />

                    <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 rounded-xl bg-[#9E1B32] hover:bg-[#B91C3C] py-3 text-xs font-semibold uppercase tracking-wider text-white transition shadow-lg shadow-[#9E1B32]/20 flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          "Enviando..."
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            Solicitar cotización formal
                          </>
                        )}
                      </button>

                      <WhatsAppLeadButton
                        href={whatsappUrl}
                        service={`catalog_list_${primaryBrandSlug}`}
                        placement="quote_list_modal"
                        className="flex-1 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 py-3 text-xs font-semibold uppercase tracking-wider text-white transition flex items-center justify-center gap-2"
                      >
                        <Phone className="h-4 w-4 text-[#25D366]" />
                        Enviar por WhatsApp
                      </WhatsAppLeadButton>
                    </div>

                    <p className="text-[11px] text-zinc-500 text-center font-light">
                      Respuesta en menos de 2 h hábiles · Factura y garantía oficial en México
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
