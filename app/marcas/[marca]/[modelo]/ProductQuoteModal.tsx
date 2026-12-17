"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardPlus,
  Minus,
  Phone,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import TurnstileWidget, {
  TURNSTILE_PENDING_MESSAGE,
  useTurnstile,
} from "@/components/TurnstileWidget";
import WhatsAppLeadButton from "@/components/WhatsAppLeadButton";
import { trackEvent } from "@/lib/analytics";
import { CatalogProduct } from "@/lib/catalog";
import { brandLeadInterest } from "@/lib/catalogBrandUi";
import { useCatalogQuoteList } from "@/lib/catalogQuoteList";
import { getStoredAttribution } from "@/lib/utmTracking";

type Props = {
  product: CatalogProduct;
};

type ScopeOption = "instalacion" | "suministro";

export default function ProductQuoteModal({ product }: Props) {
  const { items, addItem } = useCatalogQuoteList();
  const existingInList = items.find((i) => i.slug === product.slug);

  const [isOpen, setIsOpen] = useState(false);
  const [scope, setScope] = useState<ScopeOption>("instalacion");
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [showOptional, setShowOptional] = useState(false);
  const [company, setCompany] = useState("");
  const [customerType, setCustomerType] = useState("residencial");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const turnstile = useTurnstile();

  const scopeLabel =
    scope === "instalacion"
      ? "Equipo + instalación en Guadalajara / ZMG"
      : "Solo suministro de equipo";

  const whatsappMsg = encodeURIComponent(
    `Hola ALFA, me interesa cotizar el equipo oficial ${product.brand_name} ${product.model} (${product.name}) para mi proyecto.`
  );
  const whatsappUrl = `https://wa.me/523318574884?text=${whatsappMsg}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErrorMsg("Por favor ingresa tu nombre y número de WhatsApp o teléfono.");
      return;
    }

    if (turnstile.pending) {
      setErrorMsg(TURNSTILE_PENDING_MESSAGE);
      return;
    }

    setLoading(true);
    setErrorMsg("");

    const interest = brandLeadInterest(product.brand_slug);
    const serviceLabel = `Cotización de Producto: ${product.brand_name} ${product.model}`;

    const fullMessage = [
      `Modalidad: ${scopeLabel}`,
      `Cantidad estimada: ${qty} ${qty === 1 ? "pieza" : "piezas"}`,
      message.trim() ? `Comentarios: ${message.trim()}` : "",
      `[Producto SKU: ${product.sku || product.model} - Slug: ${product.slug}]`,
    ]
      .filter(Boolean)
      .join("\n");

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

      // Cada token de Turnstile sirve una sola vez.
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
        placement: "product_quote_modal",
      });

      setSuccess(true);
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
      <div className="space-y-3 pt-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => {
              setSuccess(false);
              setErrorMsg("");
              setIsOpen(true);
            }}
            className="flex-1 rounded-xl bg-[#9E1B32] hover:bg-[#B91C3C] px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white transition shadow-lg shadow-[#9E1B32]/20 flex items-center justify-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Solicitar Cotización Oficial
          </button>

          <WhatsAppLeadButton
            href={whatsappUrl}
            service={`catalog_${product.brand_slug}`}
            placement="product_detail"
            className="flex-1 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white transition flex items-center justify-center gap-2"
          >
            <Phone className="h-4 w-4 text-[#25D366]" />
            Cotizar por WhatsApp
          </WhatsAppLeadButton>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <button
            type="button"
            onClick={() => addItem(product, 1)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              existingInList
                ? "border-[#1F7A4D]/50 bg-[#1F7A4D]/15 text-[#8CE0B6] hover:bg-[#1F7A4D]/25"
                : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
            }`}
          >
            {existingInList ? (
              <>
                <Check className="h-3.5 w-3.5" />
                En tu lista de proyecto ({existingInList.qty}{" "}
                {existingInList.qty === 1 ? "pza" : "pzas"}) · +1
              </>
            ) : (
              <>
                <ClipboardPlus className="h-3.5 w-3.5 text-[#E07A8B]" />
                Agregar a lista para cotizar varios equipos
              </>
            )}
          </button>

          <p className="text-[11px] text-zinc-400 text-center sm:text-right font-light">
            Respuesta en menos de 2 h hábiles · Factura y garantía oficial
          </p>
        </div>
      </div>

      {/* Mobile Sticky CTA Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-white/15 bg-[#0E0E12]/95 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSuccess(false);
              setErrorMsg("");
              setIsOpen(true);
            }}
            className="flex-1 rounded-xl bg-[#9E1B32] hover:bg-[#B91C3C] py-3 text-xs font-semibold uppercase tracking-wider text-white transition flex items-center justify-center gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Cotizar {product.model}
          </button>

          <WhatsAppLeadButton
            href={whatsappUrl}
            service={`catalog_${product.brand_slug}`}
            placement="product_detail_mobile_sticky"
            className="shrink-0 rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-xs font-semibold text-white flex items-center justify-center gap-1.5"
          >
            <Phone className="h-3.5 w-3.5 text-[#25D366]" />
            WhatsApp
          </WhatsAppLeadButton>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative max-h-[90vh] overflow-y-auto w-full max-w-lg rounded-2xl border border-white/15 bg-[#141418] p-6 sm:p-8 shadow-2xl text-white">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar ventana de cotización"
              className="absolute right-4 top-4 rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>

            {success ? (
              <div className="text-center py-8 space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1F7A4D]/20 text-[#8CE0B6] border border-[#1F7A4D]/40">
                  <Check className="h-7 w-7" />
                </div>
                <h3 className="text-2xl font-bold font-serif text-white">
                  Solicitud Recibida
                </h3>
                <p className="text-sm text-zinc-400 max-w-sm mx-auto font-light">
                  Un ingeniero especialista de ALFA se pondrá en contacto contigo en menos de 2 horas hábiles para enviarte la cotización formal de{" "}
                  <strong className="text-white font-medium">
                    {qty}x {product.brand_name} {product.model}
                  </strong>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setSuccess(false);
                  }}
                  className="mt-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition"
                >
                  Cerrar
                </button>
              </div>
            ) : (
              <div>
                <div className="mb-5 pr-8">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E07A8B]">
                    Cotización Oficial
                  </span>
                  <h3 className="mt-1 text-xl font-bold font-serif text-white">
                    {product.brand_name} {product.model}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-1">
                    {product.name}
                  </p>
                </div>

                {errorMsg && (
                  <div className="mb-4 rounded-xl bg-red-950/60 border border-red-800/60 p-3 text-xs text-red-300">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Quick 1-click qualification: Scope + Quantity */}
                  <div className="space-y-2.5">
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

                    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2">
                      <span className="text-xs text-zinc-300">
                        Cantidad estimada
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          aria-label="Disminuir cantidad"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white transition"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-white">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.min(999, q + 1))}
                          aria-label="Aumentar cantidad"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white transition"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Minimal required contact fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                        Nombre completo *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Ing. Carlos Morales"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#9E1B32] transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                        Teléfono / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="Ej. 33 1234 5678"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#9E1B32] transition"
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
                      : "Agregar tipo de proyecto, empresa o comentarios (opcional)"}
                  </button>

                  {showOptional && (
                    <div className="space-y-3.5 pt-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Tipo de Proyecto
                          </label>
                          <select
                            value={customerType}
                            onChange={(e) => setCustomerType(e.target.value)}
                            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white outline-none focus:border-[#9E1B32] transition"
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
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Despacho o Empresa
                          </label>
                          <input
                            type="text"
                            placeholder="Opcional"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#9E1B32] transition"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Comentarios
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Ej. Ciudad, fecha estimada de entrega o dudas de compatibilidad..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#9E1B32] transition resize-none"
                        />
                      </div>
                    </div>
                  )}

                  <TurnstileWidget {...turnstile.widgetProps} theme="dark" />

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-[#9E1B32] hover:bg-[#B91C3C] py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition shadow-lg shadow-[#9E1B32]/20 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      "Enviando solicitud..."
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Enviar Solicitud de Cotización
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-zinc-500 text-center font-light">
                    Respuesta en menos de 2 h hábiles · Factura y garantía oficial en México.
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
