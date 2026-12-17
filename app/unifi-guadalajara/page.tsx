import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Network,
  Phone,
  Server,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import FaqAccordion, { FaqItem } from "@/components/FaqAccordion";
import WhatsAppLeadButton from "@/components/WhatsAppLeadButton";
import LocalBusinessJsonLd from "@/components/LocalBusinessJsonLd";
import { SITE_URL } from "@/lib/siteUrl";
import { COVERAGE_LINE, NAP, formatAddressOneLine } from "@/lib/localBusiness";

const pageUrl = `${SITE_URL}/unifi-guadalajara`;

export const metadata: Metadata = {
  // `absolute` evita que el template "%s | ALFA" del layout raiz agregue un
  // segundo sufijo de marca al titulo.
  title: {
    absolute: "Instalación de Redes Ubiquiti UniFi en Guadalajara y Zapopan | ALFA IT",
  },
  description:
    "Integradores especializados en Ubiquiti UniFi para Guadalajara y Zapopan: Wi-Fi 7 residencial y empresarial, Cloud Gateways 10G, switches PoE++, UniFi Protect y Access.",
  keywords: [
    "UniFi Guadalajara",
    "Ubiquiti Guadalajara",
    "instalador UniFi Guadalajara",
    "UniFi Zapopan",
    "redes WiFi 7 Guadalajara",
    "Ubiquiti UniFi México",
    "UniFi Protect Guadalajara",
  ],
  alternates: {
    canonical: "/unifi-guadalajara",
  },
  openGraph: {
    title: "Instalación de Redes Ubiquiti UniFi en Guadalajara y Zapopan | ALFA IT",
    description:
      "Diseño, suministro e instalación de redes Ubiquiti UniFi en la ZMG. Access Points Wi-Fi 7, Dream Machine Pro Max, switches PoE++ Capa 3 y UniFi Protect con soporte local.",
    url: pageUrl,
    type: "website",
  },
};

const whatsappUrl = `https://wa.me/${NAP.whatsapp}?text=${encodeURIComponent(
  "Hola ALFA, busco diseño o instalación de una red Ubiquiti UniFi en Guadalajara / Zapopan. Me gustaría agendar un diagnóstico."
)}`;

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Diseño e instalación de redes Ubiquiti UniFi",
  serviceType: "Instalación de redes Wi-Fi 7, switching PoE y UniFi Protect",
  url: pageUrl,
  provider: { "@id": `${SITE_URL}/#localbusiness` },
  areaServed: [
    { "@type": "City", name: "Guadalajara" },
    { "@type": "City", name: "Zapopan" },
    { "@type": "Place", name: "Zona Metropolitana de Guadalajara" },
  ],
  brand: { "@type": "Brand", name: "Ubiquiti UniFi" },
  description:
    "Diseño, cableado estructurado, instalación y configuración de ecosistemas Ubiquiti UniFi (Wi-Fi 7, Cloud Gateways 10G, switches PoE++ Capa 3, UniFi Protect y Access) para residencias y empresas en Guadalajara, Zapopan y la ZMG.",
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Redes y Cableado",
      item: `${SITE_URL}/servicios/redes`,
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "UniFi en Guadalajara",
      item: pageUrl,
    },
  ],
};

const zones = [
  "Puerta de Hierro",
  "Valle Real",
  "Andares",
  "Virreyes Residencial",
  "Colinas de San Javier",
  "Providencia",
  "Chapalita",
  "Santa Anita",
  "Bosques de San Isidro",
  "El Cielo Country Club",
  "Zona Financiera / Américas",
  "Parques Industriales ZMG",
];

const systems = [
  {
    icon: Wifi,
    title: "Wi-Fi 7 y Wi-Fi 6 de Alta Densidad",
    desc: "Access Points U7 Pro Max, U7 Pro Wall y U7 Outdoor cableados con roaming transparente. Cobertura continua en recámaras, terrazas, jardines y oficinas sin zonas muertas.",
    fit: "Residencias grandes · oficinas · terrazas",
  },
  {
    icon: Server,
    title: "Cloud Gateways 10G y Switches PoE++",
    desc: "Dream Machine Pro Max, UCG Fiber y switches Pro Max PoE Capa 3 con segmentación de VLANs (domótica, CCTV, corporativo e invitados) y redundancia de doble proveedor de internet.",
    fit: "Racks limpios · operación 24/7",
  },
  {
    icon: ShieldCheck,
    title: "UniFi Protect y UniFi Access",
    desc: "Videovigilancia 4K con analítica de IA (cámaras G5/G6 y grabadores UNVR) y control de acceso NFC/intercom administrados desde la misma consola UniFi OS, sin cuotas mensuales.",
    fit: "Ecosistema unificado · cero licencias",
  },
];

const process = [
  {
    step: "01",
    title: "Diagnóstico y Site Survey",
    desc: "Visitamos tu residencia u oficina en la ZMG, evaluamos muros, cobertura actual, nodos de cableado y capacidad de tu rack para diseñar la red a medida.",
  },
  {
    step: "02",
    title: "Arquitectura y propuesta cerrada",
    desc: "Definimos ubicación exacta de Access Points, gateway, presupuesto PoE, segmentación VLAN y respaldo UPS — con propuesta detallada y sin sorpresas.",
  },
  {
    step: "03",
    title: "Instalación, peinado y configuración",
    desc: "Instalamos equipos, organizamos el rack con cableado Cat6A o fibra, configuramos roaming, seguridad perimetral y pruebas de velocidad reales por espacio.",
  },
  {
    step: "04",
    title: "Documentación y soporte local",
    desc: "Entregamos el diagrama de red e inventario en ALFA OS, más monitoreo preventivo y soporte técnico presencial en Guadalajara y Zapopan cuando lo necesites.",
  },
];

const faqItems: FaqItem[] = [
  {
    question: "¿Por qué conviene instalar Ubiquiti UniFi en lugar de repetidores Wi-Fi comerciales?",
    answer:
      "Los repetidores comerciales dividen el ancho de banda y generan desconexiones al moverte entre habitaciones. UniFi utiliza Access Points empresariales cableados al switch central y gestionados desde una sola consola: tus dispositivos cambian de antena de forma invisible, con estabilidad real para videollamadas, streaming 4K, domótica Lutron y audio Sonos.",
  },
  {
    question: "¿UniFi cobra licencias mensuales o suscripciones en la nube?",
    answer:
      "No. Una de las mayores ventajas de Ubiquiti UniFi es que tanto la gestión de red (UniFi Network) como la grabación de cámaras (UniFi Protect) y el control de acceso (UniFi Access) corren localmente en tu consola sin cuotas recurrentes por dispositivo.",
  },
  {
    question: "¿Atienden tanto casas residenciales como oficinas y bodegas en Guadalajara?",
    answer:
      "Sí. Diseñamos redes UniFi para residencias de gran escala en corredores como Puerta de Hierro, Valle Real, Colinas de San Javier o Santa Anita, así como para despachos, corporativos, restaurantes y naves industriales en toda la Zona Metropolitana de Guadalajara.",
  },
  {
    question: "¿Pueden mejorar mi red UniFi actual si ya tengo equipos pero falla o está mal configurada?",
    answer:
      "Sí. Realizamos auditorías y reingeniería de redes UniFi existentes: ordenamos el rack, corregimos interferencia de canales, separamos redes de invitados e IoT en VLANs, actualizamos firmware y balanceamos doble enlace de internet.",
  },
  {
    question: "¿Venden los equipos UniFi con factura y garantía oficial en México?",
    answer:
      "Sí. Suministramos equipos originales Ubiquiti UniFi a través de canales oficiales en México, con factura fiscal, garantía vigente e ingeniería de puesta en marcha respaldada por ALFA.",
  },
  {
    question: "¿Cuál es el tiempo estimado de instalación?",
    answer:
      "Una red residencial típica con gateway, switch PoE y 4 a 8 Access Points se instala y configura en 1 a 2 días cuando ya existe la canalización. Para proyectos en obra nueva o corporativos con cableado estructurado, coordinamos nuestro calendario con el arquitecto o residente de obra.",
  },
];

export default function UnifiGuadalajaraPage() {
  return (
    <main className="min-h-screen bg-[#0F0F0F] text-white">
      <LocalBusinessJsonLd
        pageUrl={pageUrl}
        description="Integradores especializados en redes Ubiquiti UniFi en Guadalajara y Zapopan: Wi-Fi 7 residencial y empresarial, Cloud Gateways 10G, switches PoE++ Capa 3, UniFi Protect y UniFi Access."
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0A0A0A]">
        <Image
          src="/projects/rack-panduit.jpeg"
          alt="Rack de telecomunicaciones y red Ubiquiti UniFi instalada por ALFA en Guadalajara"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-transparent to-black/50" />

        {/* Header Bar */}
        <div className="relative mx-auto flex max-w-7xl items-center justify-between border-b border-white/10 px-5 py-6 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo-alfa.png"
              alt="ALFA High End Services"
              width={150}
              height={75}
              priority
              className="h-11 w-auto object-contain"
            />
            <span className="hidden text-xs font-semibold uppercase tracking-[0.24em] text-zinc-300 sm:block">
              High End Services
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/servicios/redes"
              className="hidden rounded border border-white/10 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-zinc-300 transition hover:border-[#B84A5A] hover:text-white sm:inline-flex"
            >
              Redes
            </Link>
            <Link
              href="/marcas/unifi"
              className="hidden rounded border border-white/15 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-zinc-200 transition hover:border-[#B84A5A] hover:text-white sm:inline-flex"
            >
              Catálogo UniFi
            </Link>
            <Link
              href="/login"
              className="rounded bg-[#7A1F2B] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#5A1320]"
            >
              Portal
            </Link>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 border border-[#B84A5A]/40 bg-[#7A1F2B]/20 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-[#F0B8C0]">
              <Network className="h-4 w-4" />
              Integradores Ubiquiti UniFi · Zona Metropolitana de Guadalajara
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] text-white sm:text-5xl lg:text-6xl">
              Redes Ubiquiti UniFi en Guadalajara y Zapopan
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-zinc-300 sm:text-lg">
              Diseñamos, instalamos y administramos redes Wi-Fi 7, gateways 10G,
              switches PoE++, UniFi Protect y control de acceso para residencias
              de alto nivel y empresas en toda la ZMG. Ingeniería real en sitio y
              soporte local — no solo venta de cajas.
            </p>

            <dl className="mt-9 grid max-w-2xl gap-x-8 gap-y-3 border-l-2 border-[#7A1F2B] pl-5 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#B84A5A]" />
                <dt className="sr-only">Dirección</dt>
                <dd className="text-zinc-300">{formatAddressOneLine()}</dd>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#B84A5A]" />
                <dt className="sr-only">Teléfono</dt>
                <dd>
                  <a
                    href={`tel:${NAP.telephone}`}
                    className="text-zinc-300 transition hover:text-white"
                  >
                    {NAP.telephoneDisplay}
                  </a>
                </dd>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#B84A5A]" />
                <dt className="sr-only">Horario</dt>
                <dd className="text-zinc-300">Lunes a viernes, 9:00 a 19:00</dd>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#B84A5A]" />
                <dt className="sr-only">Especialidad</dt>
                <dd className="text-zinc-300">Ingeniería de red + soporte ALFA OS</dd>
              </div>
            </dl>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/#diagnostico"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded bg-[#7A1F2B] px-6 text-sm font-semibold text-white transition hover:bg-[#5A1320]"
              >
                Solicitar diagnóstico de red
                <ArrowRight className="h-4 w-4" />
              </Link>
              <WhatsAppLeadButton
                href={whatsappUrl}
                service="unifi-guadalajara"
                placement="hero"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded border border-white/15 px-6 text-sm font-semibold text-white transition hover:border-[#B84A5A] hover:bg-white/5"
              >
                <Phone className="h-4 w-4" />
                WhatsApp Directo
              </WhatsAppLeadButton>
            </div>
          </div>
        </div>
      </section>

      {/* Soluciones UniFi */}
      <section className="border-t border-white/10 bg-white px-5 py-20 text-[#0F0F0F] sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#7A1F2B]">
                Ecosistema UniFi
              </p>
              <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">
                Una red rápida no depende solo del internet: depende de la ingeniería.
              </h2>
            </div>
            <p className="text-base leading-8 text-zinc-700 sm:text-lg">
              Puedes tener fibra óptica de 1 Gbps y sufrir cortes en videollamadas,
              domótica o cámaras si los Access Points están mal ubicados o el switch
              no está bien dimensionado. Diseñamos tu red UniFi de punta a punta para
              que opere de forma silenciosa y constante.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {systems.map((system) => {
              const Icon = system.icon;
              return (
                <div
                  key={system.title}
                  className="rounded-2xl border border-zinc-200 bg-[#F9F9F8] p-7 transition duration-200 hover:border-[#7A1F2B]/40 hover:shadow-md"
                >
                  <Icon className="h-8 w-8 text-[#7A1F2B]" />
                  <h3 className="mt-5 text-xl font-semibold text-[#0F0F0F]">
                    {system.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-zinc-600">
                    {system.desc}
                  </p>
                  <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#7A1F2B]">
                    {system.fit}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cobertura */}
      <section className="border-t border-white/10 bg-[#0F0F0F] px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#F0B8C0]">
              Cobertura local
            </p>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">
              {COVERAGE_LINE}
            </h2>
            <p className="mt-5 text-base leading-8 text-zinc-400">
              Atendemos residencias, corporativos, despachos y parques industriales en
              toda la Zona Metropolitana de Guadalajara con visita técnica local sin
              costo de traslado.
            </p>
          </div>

          <ul className="mt-12 flex flex-wrap gap-2.5">
            {zones.map((zone) => (
              <li
                key={zone}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-zinc-300"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#B84A5A]" />
                {zone}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Proceso */}
      <section className="border-t border-white/10 bg-white px-5 py-20 text-[#0F0F0F] sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#7A1F2B]">
              Cómo trabajamos
            </p>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">
              Del levantamiento técnico a una red documentada y monitoreada.
            </h2>
          </div>

          <ol className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((item) => (
              <li key={item.step} className="border-t-2 border-[#7A1F2B] pt-5">
                <p className="font-mono text-xs font-semibold tracking-widest text-[#7A1F2B]">
                  {item.step}
                </p>
                <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-7 text-zinc-600">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-14 flex flex-wrap gap-4">
            <Link
              href="/marcas/unifi"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-100 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#7A1F2B] transition hover:border-[#7A1F2B]/40 hover:text-[#5A1320]"
            >
              <span>Ver catálogo Ubiquiti UniFi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/servicios/redes"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-100 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#7A1F2B] transition hover:border-[#7A1F2B]/40 hover:text-[#5A1320]"
            >
              <span>Todo sobre redes y cableado estructurado</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <FaqAccordion
        title="Preguntas frecuentes sobre Ubiquiti UniFi en Guadalajara"
        eyebrow="Antes de cotizar"
        items={faqItems}
      />

      {/* CTA */}
      <section className="border-t border-white/10 bg-[#5A1320] px-5 py-20 text-white sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#F0B8C0]">
              Siguiente paso
            </p>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">
              Agenda un diagnóstico de red en tu residencia u oficina.
            </h2>
            <p className="mt-4 text-base text-zinc-200">
              Evaluamos tu cobertura, cableado y rack en Guadalajara o Zapopan y te
              entregamos una arquitectura UniFi a medida con propuesta formal. Sin
              costo y sin compromiso.
            </p>
            <p className="mt-5 text-sm text-zinc-300">
              {formatAddressOneLine()} ·{" "}
              <a
                href={`tel:${NAP.telephone}`}
                className="font-semibold text-white underline-offset-4 hover:underline"
              >
                {NAP.telephoneDisplay}
              </a>{" "}
              · Lunes a viernes, 9:00 a 19:00
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/#diagnostico"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded bg-white px-6 text-sm font-semibold text-[#5A1320] transition hover:bg-zinc-100"
            >
              Solicitar diagnóstico
              <ArrowRight className="h-4 w-4" />
            </Link>
            <WhatsAppLeadButton
              href={whatsappUrl}
              service="unifi-guadalajara"
              placement="cta_section"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded border border-white/20 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Phone className="h-4 w-4" />
              WhatsApp
            </WhatsAppLeadButton>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#0A0A0A] px-5 py-12 text-center text-xs text-zinc-500 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <Image
              src="/logo-alfa.png"
              alt="ALFA High End Services"
              width={120}
              height={60}
              className="h-8 w-auto object-contain"
            />
            <span className="text-zinc-400">
              © {new Date().getFullYear()} ALFA High End Services.
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/" className="transition hover:text-zinc-300">
              Inicio
            </Link>
            <Link
              href="/servicios/redes"
              className="transition hover:text-zinc-300"
            >
              Redes
            </Link>
            <Link href="/marcas/unifi" className="transition hover:text-zinc-300">
              Catálogo UniFi
            </Link>
            <Link href="/portafolio" className="transition hover:text-zinc-300">
              Portafolio
            </Link>
            <Link href="/blog" className="transition hover:text-zinc-300">
              Blog
            </Link>
            <Link
              href="/aviso-de-privacidad"
              className="transition hover:text-zinc-300"
            >
              Aviso de Privacidad
            </Link>
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-7xl text-[11px] text-zinc-600">
          {COVERAGE_LINE}.
        </p>
      </footer>
    </main>
  );
}
