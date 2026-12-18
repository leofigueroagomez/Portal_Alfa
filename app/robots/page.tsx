import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import FaqAccordion, { FaqItem } from "@/components/FaqAccordion";
import WhatsAppLeadButton from "@/components/WhatsAppLeadButton";
import LocalBusinessJsonLd from "@/components/LocalBusinessJsonLd";
import { STATIC_BRANDS } from "@/lib/catalogData";
import { ROBOTS_CATALOG_PRODUCTS } from "@/lib/catalogData/robots";
import { SITE_URL } from "@/lib/siteUrl";
import { COVERAGE_LINE, NAP, formatAddressOneLine } from "@/lib/localBusiness";

const pageUrl = `${SITE_URL}/robots`;
const pageTitle = "Robots para Empresas en México: Meseros, Limpieza y Almacén | ALFA";
const pageDescription =
  "Robots meseros, de limpieza, de carga, brazos colaborativos y humanoides para restaurantes, hoteles, almacenes e industria en México. Asesoría y puesta en marcha con ALFA.";
const heroImage = "/catalog/keenon/t10ls.webp";

export const metadata: Metadata = {
  // `absolute` evita que el template "%s | ALFA" agregue un segundo sufijo.
  title: { absolute: pageTitle },
  description: pageDescription,
  keywords: [
    "robots para empresas México",
    "robot mesero",
    "robot de limpieza industrial",
    "robots para almacén",
    "robot humanoide México",
    "brazo robótico colaborativo",
    "robots Guadalajara",
  ],
  alternates: { canonical: "/robots" },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    siteName: "ALFA High End Services",
    type: "website",
    images: [{ url: heroImage, width: 1000, height: 1000, alt: "Robot mesero DINERBOT T10" }],
  },
};

const whatsappUrl = (message: string) =>
  `https://wa.me/${NAP.whatsapp}?text=${encodeURIComponent(message)}`;

const generalWhatsapp = whatsappUrl(
  "Hola ALFA, me interesa un robot para mi negocio. Me gustaría recibir asesoría."
);

type Solution = {
  id: string;
  sector: string;
  title: string;
  desc: string;
  image: string;
  alt: string;
  models: string[];
  catalog: { href: string; label: string };
  message: string;
};

const solutions: Solution[] = [
  {
    id: "restaurantes-y-hoteles",
    sector: "Restaurantes y hoteles",
    title: "Tu equipo atiende. El robot hace los viajes.",
    desc: "Lleva platillos, retira loza y entrega en habitaciones. Tus meseros dejan de recorrer kilómetros y se quedan donde hacen la diferencia: con el cliente.",
    image: "/catalog/keenon/t11ls.webp",
    alt: "Robot mesero Keenon DINERBOT T11",
    models: ["keenon-dinerbot-t10", "keenon-dinerbot-t11", "keenon-butlerbot-w3"],
    catalog: { href: "/marcas/keenon", label: "Ver robots Keenon" },
    message: "Hola ALFA, me interesa un robot para mi restaurante u hotel.",
  },
  {
    id: "limpieza",
    sector: "Plazas, hospitales y oficinas",
    title: "Pisos limpios todo el día, sin cerrar.",
    desc: "Barren, friegan y aspiran con gente alrededor, de noche o en horario de atención. Desde un local con pasillos angostos hasta una nave completa.",
    image: "/catalog/pudu/cc1pro.webp",
    alt: "Robot de limpieza Pudu CC1 Pro",
    models: ["pudu-cc1-pro", "keenon-c40", "pudu-bg1"],
    catalog: { href: "/marcas/pudu", label: "Ver robots Pudu" },
    message: "Hola ALFA, me interesa un robot de limpieza para mi espacio.",
  },
  {
    id: "almacen",
    sector: "Almacenes y centros de distribución",
    title: "La mercancía llega sola a su lugar.",
    desc: "Robots que levantan el rack y lo llevan al operador, y montacargas que trabajan sin conductor. De 100 kilos a 3 toneladas por viaje.",
    image: "/catalog/hikrobot/mrq71000cedice.webp",
    alt: "Robot móvil autónomo Hikrobot para racks",
    models: ["pudu-t300", "hikrobot-mrq3600ced-hi", "hikrobot-fmrf51600"],
    catalog: { href: "/marcas/hikrobot", label: "Ver robots Hikrobot" },
    message: "Hola ALFA, me interesa automatizar el movimiento de carga en mi almacén.",
  },
  {
    id: "industria",
    sector: "Manufactura",
    title: "La misma precisión en cada pieza.",
    desc: "Brazos colaborativos que ensamblan, empacan, sueldan y paletizan. Se programan de forma visual y se reasignan cuando cambia tu producción.",
    image: "/catalog/dobot/cr10a.webp",
    alt: "Brazo robótico colaborativo Dobot CR10A",
    models: ["dobot-cr10a", "dobot-cr10a-welding", "dobot-paletizador-cr20a-fijo"],
    catalog: { href: "/marcas/dobot", label: "Ver brazos Dobot" },
    message: "Hola ALFA, me interesa un brazo robótico para mi línea de producción.",
  },
  {
    id: "exteriores",
    sector: "Campus, parques y clubes",
    title: "Hectáreas de pasto, siempre parejas.",
    desc: "Cortan, recolectan, descargan y retoman donde se quedaron. Con modelos para áreas verdes amplias y para campos de golf.",
    image: "/catalog/pudu/gt5.webp",
    alt: "Robot podador autónomo Pudu GT5",
    models: ["pudu-gt3", "pudu-gt5", "pudu-gt7"],
    catalog: { href: "/marcas/pudu", label: "Ver robots Pudu" },
    message: "Hola ALFA, me interesa un robot podador para mis áreas verdes.",
  },
];

const showcase = [
  { slug: "unitree-g1", line: "El humanoide que se roba cada evento." },
  { slug: "unitree-go2-pro", line: "Cuatro patas para recibir, recorrer e inspeccionar." },
  { slug: "dobot-barra-de-cafe-robotica", line: "Una barra de café que es espectáculo." },
];

const steps = [
  {
    title: "Nos cuentas la tarea",
    desc: "Qué quieres resolver, en qué horario y con cuánta carga. No necesitas saber de robots.",
  },
  {
    title: "Revisamos tu espacio",
    desc: "Medimos pasillos, pisos, rampas, elevadores y red. Si un robot no te conviene, te lo decimos.",
  },
  {
    title: "Recibes una propuesta clara",
    desc: "Modelo, accesorios, puesta en marcha y tiempos de entrega en un solo documento.",
  },
  {
    title: "Lo dejamos trabajando",
    desc: "Configuramos recorridos, hacemos pruebas contigo y capacitamos a tu equipo.",
  },
];

const faqItems: FaqItem[] = [
  {
    question: "¿Cuánto cuesta un robot para mi negocio?",
    answer:
      "Depende de la tarea, el modelo y los accesorios, como estaciones de carga o de agua. Cuéntanos qué quieres resolver y te enviamos una propuesta con el equipo, la puesta en marcha y la capacitación.",
  },
  {
    question: "¿Necesito modificar mi local para usar un robot?",
    answer:
      "En muchos casos no. La mayoría de los robots de servicio se ubica con láser y cámaras. Lo que sí revisamos es el ancho de pasillos, los desniveles, el tipo de piso y el lugar de la estación de carga. Algunos modelos usan etiquetas en el techo o códigos en el piso, y te lo indicamos desde la propuesta.",
  },
  {
    question: "¿Un robot mesero cabe en pasillos angostos?",
    answer:
      "Hay modelos para pasillos desde 49 cm, como el DINERBOT T11, y otros que necesitan entre 55 y 80 cm. Medimos tus recorridos antes de recomendarte uno.",
  },
  {
    question: "¿Pueden trabajar con clientes y personal alrededor?",
    answer:
      "Los robots de servicio están diseñados para circular entre personas: detectan obstáculos, se detienen y los rodean. En aplicaciones industriales, la estación o la ruta requiere además una evaluación de riesgos, que se considera en el proyecto.",
  },
  {
    question: "¿Pueden usar el elevador?",
    answer:
      "Algunos modelos sí, mediante un módulo de integración con el elevador. Necesitamos revisar la marca y el control de tu equipo para confirmar si es compatible.",
  },
  {
    question: "¿Qué debo tener listo antes de la instalación?",
    answer:
      "Un contacto eléctrico donde irá la estación de carga y, según el modelo, cobertura Wi-Fi en los recorridos o toma de agua y drenaje. Te entregamos la lista exacta antes de empezar. La instalación eléctrica corre por cuenta del cliente.",
  },
  {
    question: "¿Atienden fuera de Guadalajara?",
    answer:
      "Sí. Estamos en la Zona Metropolitana de Guadalajara y atendemos proyectos en otras ciudades de México. El traslado se incluye en la propuesta.",
  },
];

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Robots para empresas en México",
  serviceType: "Asesoría, suministro y puesta en marcha de robots de servicio e industriales",
  url: pageUrl,
  provider: { "@id": `${SITE_URL}/#localbusiness` },
  areaServed: { "@type": "Country", name: "México" },
  description: pageDescription,
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Robots", item: pageUrl },
  ],
};

const productBySlug = new Map(ROBOTS_CATALOG_PRODUCTS.map((p) => [p.slug, p]));
const robotBrandSlugs = new Set(ROBOTS_CATALOG_PRODUCTS.map((p) => p.brand_slug));
const robotBrands = STATIC_BRANDS.filter((b) => robotBrandSlugs.has(b.slug)).map((b) => ({
  ...b,
  count: ROBOTS_CATALOG_PRODUCTS.filter((p) => p.brand_slug === b.slug).length,
}));

export default function RobotsPage() {
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white">
      <LocalBusinessJsonLd pageUrl={pageUrl} description={pageDescription} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60%_70%_at_75%_55%,rgba(122,31,43,0.45),transparent_70%)]"
        />
        <header className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8 lg:px-12">
          <Link href="/" aria-label="ALFA, inicio">
            <Image
              src="/logo-alfa.png"
              alt="ALFA High End Services"
              width={150}
              height={75}
              priority
              className="h-11 w-auto object-contain"
            />
          </Link>
          <nav className="flex items-center gap-6 text-sm text-zinc-300">
            <a href="#soluciones" className="hidden transition hover:text-white sm:inline">
              Soluciones
            </a>
            <a href="#catalogo" className="transition hover:text-white">
              Catálogo
            </a>
          </nav>
        </header>

        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-12 lg:pb-24 lg:pt-12">
          <div>
            <p className="text-sm font-medium text-[#F0B8C0]">Robots para empresas en México</p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Contrata a quien nunca se cansa.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-300">
              Robots que sirven mesas, limpian pisos, mueven tarimas y reciben
              visitantes. Te ayudamos a elegir el correcto y lo dejamos trabajando
              en tu negocio.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <WhatsAppLeadButton
                href={generalWhatsapp}
                service="robots"
                placement="hero"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded bg-[#7A1F2B] px-7 text-sm font-semibold text-white transition hover:bg-[#5A1320]"
              >
                <Phone className="h-4 w-4" />
                Pedir asesoría por WhatsApp
              </WhatsAppLeadButton>
              <a
                href="#soluciones"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded border border-white/20 px-7 text-sm font-semibold text-white transition hover:bg-white/5"
              >
                Ver qué pueden hacer
              </a>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[600px]">
            <Image
              src="/catalog/unitree/go2pro.webp"
              alt="Robot cuadrúpedo Unitree Go2 Pro"
              width={1000}
              height={1000}
              priority
              sizes="(min-width: 1024px) 320px, 55vw"
              className="absolute -right-[4%] bottom-0 w-[64%]"
            />
            <Image
              src={heroImage}
              alt="Robot mesero Keenon DINERBOT T10"
              width={1000}
              height={1000}
              priority
              sizes="(min-width: 1024px) 560px, 90vw"
              className="absolute -left-[14%] bottom-0 w-[94%] max-w-none"
            />
          </div>
        </div>
      </section>

      {/* Soluciones */}
      <section id="soluciones" className="scroll-mt-4 bg-white px-5 py-20 text-[#0F0F0F] sm:px-8 sm:py-28 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            ¿Qué trabajo quieres quitarle de encima a tu equipo?
          </h2>

          <div className="mt-16 space-y-20 sm:space-y-28">
            {solutions.map((solution, index) => (
              <article
                key={solution.id}
                id={solution.id}
                className="grid scroll-mt-8 items-center gap-8 lg:grid-cols-2 lg:gap-16"
              >
                <div
                  className={`flex aspect-[4/3] items-center justify-center rounded-3xl bg-gradient-to-b from-[#2A2A2E] to-[#111113] p-8 ${
                    index % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <Image
                    src={solution.image}
                    alt={solution.alt}
                    width={1000}
                    height={1000}
                    sizes="(min-width: 1024px) 560px, 90vw"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#7A1F2B]">{solution.sector}</p>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-4xl">
                    {solution.title}
                  </h3>
                  <p className="mt-4 text-base leading-8 text-zinc-600 sm:text-lg">
                    {solution.desc}
                  </p>
                  <ul className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
                    {solution.models.map((slug) => {
                      const product = productBySlug.get(slug);
                      if (!product) return null;
                      return (
                        <li key={slug}>
                          <Link
                            href={`/marcas/${product.brand_slug}/${product.slug}`}
                            className="group flex items-center justify-between gap-4 py-3.5 text-sm transition hover:text-[#7A1F2B]"
                          >
                            <span className="first-letter:uppercase">
                              {product.name?.split(": ")[1]}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-2 font-semibold">
                              {product.model}
                              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                    <WhatsAppLeadButton
                      href={whatsappUrl(solution.message)}
                      service="robots"
                      placement={`solution_${solution.id}`}
                      className="inline-flex min-h-11 items-center justify-center rounded bg-[#7A1F2B] px-6 text-sm font-semibold text-white transition hover:bg-[#5A1320]"
                    >
                      Cotizar esta solución
                    </WhatsAppLeadButton>
                    <Link
                      href={solution.catalog.href}
                      className="text-sm font-semibold text-[#7A1F2B] underline-offset-4 hover:underline"
                    >
                      {solution.catalog.label}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Eventos */}
      <section id="eventos" className="bg-[#0A0A0A] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Y también están los que todos quieren grabar.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
            Humanoides, cuadrúpedos y experiencias para ferias, lanzamientos,
            vestíbulos, universidades y centros de investigación.
          </p>
          <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            {showcase.map(({ slug, line }) => {
              const product = productBySlug.get(slug);
              if (!product?.image_url) return null;
              return (
                <Link
                  key={slug}
                  href={`/marcas/${product.brand_slug}/${product.slug}`}
                  className="group block"
                >
                  <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-gradient-to-b from-[#1D1D20] to-[#121214] p-6">
                    <Image
                      src={product.image_url}
                      alt={product.name ?? product.model ?? ""}
                      width={1000}
                      height={1000}
                      sizes="(min-width: 768px) 380px, 90vw"
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-5 text-lg font-semibold">
                    {product.brand_name.replace(" Robotics", "")} {product.model}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-zinc-400">{line}</p>
                </Link>
              );
            })}
          </div>
          <Link
            href="/marcas/unitree"
            className="mt-12 inline-flex items-center gap-2 text-sm font-semibold text-[#F0B8C0] transition hover:text-white"
          >
            Ver humanoides y cuadrúpedos
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Proceso y catálogo */}
      <section className="bg-[#F7F6F4] px-5 py-20 text-[#0F0F0F] sm:px-8 sm:py-28 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            De la idea al primer turno, te acompañamos.
          </h2>
          <ol className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title}>
                <p className="text-sm font-semibold text-[#7A1F2B]">{index + 1}</p>
                <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-600">{step.desc}</p>
              </li>
            ))}
          </ol>

          <div id="catalogo" className="mt-24 scroll-mt-10">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {ROBOTS_CATALOG_PRODUCTS.length} modelos para comparar
            </h2>
            <ul className="mt-8 divide-y divide-zinc-300 border-y border-zinc-300">
              {robotBrands.map((brand) => (
                <li key={brand.slug}>
                  <Link
                    href={`/marcas/${brand.slug}`}
                    className="group grid items-center gap-x-6 gap-y-1 py-6 transition hover:text-[#7A1F2B] sm:grid-cols-[14rem_1fr_auto]"
                  >
                    <span className="text-xl font-semibold">{brand.name}</span>
                    <span className="text-sm text-zinc-600 sm:text-base">{brand.tagline}</span>
                    <span className="inline-flex items-center gap-2 text-sm font-semibold">
                      {brand.count} modelos
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <FaqAccordion title="Lo que todos preguntan" eyebrow="Antes de decidir" items={faqItems} />

      {/* CTA */}
      <section className="bg-[#5A1320] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Cuéntanos qué tarea te quita más tiempo.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-200 sm:text-lg">
            Te decimos si hay un robot que la resuelva y qué necesitas para ponerlo
            a trabajar. La asesoría no tiene costo.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <WhatsAppLeadButton
              href={generalWhatsapp}
              service="robots"
              placement="cta_section"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded bg-white px-7 text-sm font-semibold text-[#5A1320] transition hover:bg-zinc-100"
            >
              <Phone className="h-4 w-4" />
              Escribir por WhatsApp
            </WhatsAppLeadButton>
            <Link
              href="/#diagnostico"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded border border-white/30 px-7 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Dejar mis datos
            </Link>
          </div>
          <p className="mt-8 text-sm text-zinc-300">
            {formatAddressOneLine()} ·{" "}
            <a
              href={`tel:${NAP.telephone}`}
              className="font-semibold text-white underline-offset-4 hover:underline"
            >
              {NAP.telephoneDisplay}
            </a>
          </p>
        </div>
      </section>

      <footer className="bg-[#0A0A0A] px-5 py-12 text-xs text-zinc-400 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
          <span>© {new Date().getFullYear()} ALFA High End Services.</span>
          <nav className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/" className="transition hover:text-white">
              Inicio
            </Link>
            <Link href="/marcas" className="transition hover:text-white">
              Marcas
            </Link>
            <Link href="/portafolio" className="transition hover:text-white">
              Portafolio
            </Link>
            <Link href="/aviso-de-privacidad" className="transition hover:text-white">
              Aviso de Privacidad
            </Link>
          </nav>
        </div>
        <p className="mx-auto mt-6 max-w-7xl text-center text-[11px] text-zinc-500 sm:text-left">
          {COVERAGE_LINE}.
        </p>
      </footer>
    </main>
  );
}
