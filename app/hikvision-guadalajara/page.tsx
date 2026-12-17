import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import FaqAccordion, { FaqItem } from "@/components/FaqAccordion";
import WhatsAppLeadButton from "@/components/WhatsAppLeadButton";
import LocalBusinessJsonLd from "@/components/LocalBusinessJsonLd";
import { SITE_URL } from "@/lib/siteUrl";
import { COVERAGE_LINE, NAP, formatAddressOneLine } from "@/lib/localBusiness";

const pageUrl = `${SITE_URL}/hikvision-guadalajara`;

export const metadata: Metadata = {
  // `absolute` evita que el template "%s | ALFA" del layout raiz agregue un
  // segundo sufijo de marca al titulo.
  title: {
    absolute: "Instalación de Cámaras Hikvision en Guadalajara y Zapopan | ALFA IT",
  },
  description:
    "Distribuidor e instalador autorizado Hikvision en Guadalajara y Zapopan: cámaras ColorVu 24/7, analítica AcuSense, NVR 4K, videoporteros IP, control de acceso y alarma AX PRO.",
  keywords: [
    "Hikvision Guadalajara",
    "cámaras Hikvision Guadalajara",
    "instalador Hikvision Guadalajara",
    "Hikvision Zapopan",
    "Hikvision ColorVu Guadalajara",
    "Hikvision AcuSense México",
    "CCTV residencial Guadalajara",
  ],
  alternates: {
    canonical: "/hikvision-guadalajara",
  },
  openGraph: {
    title: "Instalación de Cámaras Hikvision en Guadalajara y Zapopan | ALFA IT",
    description:
      "Diseño, suministro e instalación de videovigilancia y control de acceso Hikvision en la ZMG: ColorVu, AcuSense, PTZ DarkFighter, NVR 4K y AX PRO con soporte local.",
    url: pageUrl,
    type: "website",
  },
};

const whatsappUrl = `https://wa.me/${NAP.whatsapp}?text=${encodeURIComponent(
  "Hola ALFA, busco cotización o instalación de cámaras Hikvision en Guadalajara / Zapopan. Me gustaría agendar un diagnóstico."
)}`;

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Instalación de sistemas de videovigilancia y control de acceso Hikvision",
  serviceType: "Instalación de CCTV IP, cámaras ColorVu, AcuSense y control de acceso",
  url: pageUrl,
  provider: { "@id": `${SITE_URL}/#localbusiness` },
  areaServed: [
    { "@type": "City", name: "Guadalajara" },
    { "@type": "City", name: "Zapopan" },
    { "@type": "Place", name: "Zona Metropolitana de Guadalajara" },
  ],
  brand: { "@type": "Brand", name: "Hikvision" },
  description:
    "Diseño, suministro, instalación y puesta en marcha de sistemas Hikvision en Guadalajara y Zapopan: cámaras IP ColorVu 24/7, analítica AcuSense, PTZ, NVR 4K, videoporteros IP, control de acceso biométrico y paneles de alarma AX PRO.",
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Seguridad Electrónica y CCTV",
      item: `${SITE_URL}/servicios/cctv`,
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "Hikvision en Guadalajara",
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
  "Zona Industrial / El Salto",
  "Parques Industriales ZMG",
];

const systems = [
  {
    icon: Camera,
    title: "Cámaras IP ColorVu y AcuSense",
    desc: "Imagen nítida a color las 24 horas incluso en baja luz (ColorVu) combinada con inteligencia artificial AcuSense que distingue personas y vehículos para eliminar falsas alertas en tu celular.",
    fit: "Residencias · perímetros · fachadas",
  },
  {
    icon: ShieldCheck,
    title: "NVR 4K, PTZ DarkFighter y Respaldo",
    desc: "Grabadores NVR PoE con discos de grado videovigilancia (15, 30 o 90 días de retención), cámaras PTZ de largo alcance para bodegas o cotos y respaldo eléctrico UPS para no perder grabación.",
    fit: "Empresas · naves · condominios",
  },
  {
    icon: Lock,
    title: "Control de Acceso, Videoporteros y AX PRO",
    desc: "Terminales MinMoe de reconocimiento facial y huella, videoporteros IP con apertura desde Hik-Connect y paneles de alarma inalámbricos AX PRO integrados en la misma plataforma.",
    fit: "Accesos peatonales · casetas · oficinas",
  },
];

const process = [
  {
    step: "01",
    title: "Levantamiento de seguridad en sitio",
    desc: "Recorremos tu casa, empresa o nave en la ZMG para mapear puntos ciegos, alturas de montaje, iluminación nocturna y días de grabación requeridos.",
  },
  {
    step: "02",
    title: "Diseño y propuesta cerrada",
    desc: "Definimos modelos exactos de cámaras, lentes, capacidad de disco duro, canalización oculta y respaldo de energía — con precio claro y garantía oficial.",
  },
  {
    step: "03",
    title: "Instalación estética y configuración",
    desc: "Ejecutamos cableado 100% cobre sin cables expuestos, fijación profesional, configuración de alertas inteligentes AcuSense y acceso remoto seguro en Hik-Connect.",
  },
  {
    step: "04",
    title: "Bitácora y soporte local",
    desc: "Tu sistema queda documentado en ALFA OS con planos de ubicación, usuarios y respaldo. Si necesitas mantenimiento, ampliación o soporte técnico, vamos directamente en la ZMG.",
  },
];

const faqItems: FaqItem[] = [
  {
    question: "¿Qué diferencia hay entre una cámara Hikvision normal y una ColorVu con AcuSense?",
    answer:
      "Las cámaras tradicionales cambian a blanco y negro de noche con infrarrojo y disparan alertas por cualquier sombra, lluvia o mascota. ColorVu mantiene video a color 24/7 para identificar ropa o vehículos, y AcuSense usa inteligencia artificial para notificarte únicamente cuando detecta personas o automóviles en zonas clave.",
  },
  {
    question: "¿Requiere pagar renta mensual para ver las cámaras en el celular?",
    answer:
      "No. Las cámaras y grabadores Hikvision graban localmente en tu NVR y se consultan sin costo mensual desde la aplicación oficial Hik-Connect en iOS, Android o computadora.",
  },
  {
    question: "¿Instalan en casas terminadas sin dejar cables visibles?",
    answer:
      "Sí. Cuidamos la estética arquitectónica de la residencia usando canalizaciones existentes, pasos por plafón o tubería discreta del color de la fachada, seleccionando cámaras compactas (turret o domo) que se integran limpiamente con los acabados.",
  },
  {
    question: "¿Pueden integrar control de acceso facial, videoportero y alarma Hikvision?",
    answer:
      "Sí. Integramos videoporteros IP, terminales de reconocimiento facial MinMoe, lectores vehiculares/ANPR y paneles de alarma AX PRO dentro del mismo ecosistema Hikvision, todo administrable de forma unificada.",
  },
  {
    question: "¿Los equipos Hikvision incluyen factura y garantía oficial en México?",
    answer:
      "Sí. Somos distribuidores autorizados e integradores en Guadalajara; todos los equipos son originales de canal oficial en México, con factura fiscal, garantía vigente y soporte local directo.",
  },
  {
    question: "¿Atienden proyectos comerciales, cotos residenciales y bodegas en la ZMG?",
    answer:
      "Sí. Además de residencias premium en Zapopan y Guadalajara, diseñamos e instalamos sistemas CCTV y control de acceso para oficinas, restaurantes, cotos residenciales, comercios y parques industriales en toda la Zona Metropolitana.",
  },
];

export default function HikvisionGuadalajaraPage() {
  return (
    <main className="min-h-screen bg-[#0F0F0F] text-white">
      <LocalBusinessJsonLd
        pageUrl={pageUrl}
        description="Distribuidor e instalador autorizado Hikvision en Guadalajara y Zapopan: cámaras IP ColorVu 24/7, analítica AcuSense, NVR 4K, videoporteros IP, control de acceso biométrico y alarma AX PRO."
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
          src="/projects/residencia-premium.jpeg"
          alt="Sistema de videovigilancia y cámaras Hikvision instalado por ALFA en Guadalajara"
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
              href="/servicios/cctv"
              className="hidden rounded border border-white/10 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-zinc-300 transition hover:border-[#B84A5A] hover:text-white sm:inline-flex"
            >
              CCTV
            </Link>
            <Link
              href="/marcas/hikvision"
              className="hidden rounded border border-white/15 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-zinc-200 transition hover:border-[#B84A5A] hover:text-white sm:inline-flex"
            >
              Catálogo Hikvision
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
              <Camera className="h-4 w-4" />
              Distribuidor e Integrador Hikvision · Zona Metropolitana de Guadalajara
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] text-white sm:text-5xl lg:text-6xl">
              Cámaras y Seguridad Hikvision en Guadalajara y Zapopan
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-zinc-300 sm:text-lg">
              Diseñamos, suministramos e instalamos sistemas de videovigilancia IP
              ColorVu, analítica AcuSense, control de acceso facial y alarmas AX PRO
              para residencias de alto nivel y empresas en toda la ZMG. Instalación
              limpia, garantía oficial y soporte local.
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
                <dt className="sr-only">Respaldo</dt>
                <dd className="text-zinc-300">Equipos originales + soporte ALFA OS</dd>
              </div>
            </dl>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/#diagnostico"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded bg-[#7A1F2B] px-6 text-sm font-semibold text-white transition hover:bg-[#5A1320]"
              >
                Solicitar diagnóstico de seguridad
                <ArrowRight className="h-4 w-4" />
              </Link>
              <WhatsAppLeadButton
                href={whatsappUrl}
                service="hikvision-guadalajara"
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

      {/* Soluciones Hikvision */}
      <section className="border-t border-white/10 bg-white px-5 py-20 text-[#0F0F0F] sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#7A1F2B]">
                Ingeniería en Seguridad
              </p>
              <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">
                Protección inteligente que te avisa lo importante, no cada sombra.
              </h2>
            </div>
            <p className="text-base leading-8 text-zinc-700 sm:text-lg">
              Un sistema de cámaras mal diseñado solo sirve para ver grabaciones
              borrosas después de un incidente. Diseñamos cobertura sin puntos
              ciegos con tecnología ColorVu y AcuSense para prevenir intrusiones en
              tiempo real y mantener una instalación visualmente limpia.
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
              Instalamos y damos soporte presencial en residencias, cotos, oficinas,
              comercios y parques industriales de toda la Zona Metropolitana de
              Guadalajara sin costo adicional de traslado.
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
              Del levantamiento en sitio a un sistema documentado y respaldado.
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
              href="/marcas/hikvision"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-100 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#7A1F2B] transition hover:border-[#7A1F2B]/40 hover:text-[#5A1320]"
            >
              <span>Ver catálogo completo Hikvision (350+ equipos)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/servicios/cctv"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-100 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#7A1F2B] transition hover:border-[#7A1F2B]/40 hover:text-[#5A1320]"
            >
              <span>Todo sobre videovigilancia y CCTV</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <FaqAccordion
        title="Preguntas frecuentes sobre Hikvision en Guadalajara"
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
              Agenda una evaluación de seguridad en tu propiedad.
            </h2>
            <p className="mt-4 text-base text-zinc-200">
              Visitamos tu casa, oficina o nave en Guadalajara o Zapopan y te
              entregamos un proyecto Hikvision a medida con propuesta cerrada. Sin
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
              service="hikvision-guadalajara"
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
              href="/servicios/cctv"
              className="transition hover:text-zinc-300"
            >
              CCTV
            </Link>
            <Link
              href="/marcas/hikvision"
              className="transition hover:text-zinc-300"
            >
              Catálogo Hikvision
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
