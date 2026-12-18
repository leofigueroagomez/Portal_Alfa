import type { MetadataRoute } from "next";
import { STATIC_BRANDS, STATIC_CATALOG_PRODUCTS } from "@/lib/catalogData";
import { STATIC_PORTFOLIO_PROJECTS } from "@/lib/portfolioData";
import { STATIC_BLOG_POSTS } from "@/lib/blogData";
import { SITE_URL } from "@/lib/siteUrl";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  // `lastModified` solo se declara cuando hay una fecha real (blog). Marcar todo
  // como modificado en cada build hace que Google ignore la senal en todo el sitio.

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/blog`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/servicios/iluminacion`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      // Landing de ciudad: objetivo "Lutron Guadalajara" / "Lutron Zapopan".
      url: `${baseUrl}/lutron-guadalajara`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      // Landing de ciudad: objetivo "UniFi Guadalajara" / "Ubiquiti Zapopan".
      url: `${baseUrl}/unifi-guadalajara`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      // Landing de ciudad: objetivo "Hikvision Guadalajara" / "cámaras Hikvision Zapopan".
      url: `${baseUrl}/hikvision-guadalajara`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/servicios/audio-video`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/servicios/redes`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/servicios/cctv`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/servicios/control-de-acceso`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/simulador-audio`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/robots`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/arquitectos`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/marcas`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/portafolio`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/aviso-de-privacidad`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Brand URLs
  const brandPages: MetadataRoute.Sitemap = STATIC_BRANDS.map((brand) => ({
    url: `${baseUrl}/marcas/${brand.slug}`,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  // Product URLs (Lutron RadioRA 3, Sonos & others)
  const productPages: MetadataRoute.Sitemap = STATIC_CATALOG_PRODUCTS.map((prod) => ({
    url: `${baseUrl}/marcas/${prod.brand_slug}/${prod.slug}`,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  // Portfolio Project URLs
  const portfolioPages: MetadataRoute.Sitemap = STATIC_PORTFOLIO_PROJECTS.map((project) => ({
    url: `${baseUrl}/portafolio/${project.slug}`,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  // Blog Post URLs
  const blogPages: MetadataRoute.Sitemap = STATIC_BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: `${post.publishedAt}T08:00:00.000Z`,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  return [
    ...staticPages,
    ...brandPages,
    ...productPages,
    ...portfolioPages,
    ...blogPages,
  ];
}
