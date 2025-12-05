import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "website" | "article";
}

const DEFAULT_TITLE = "Lumina Creative Agency";
const DEFAULT_DESCRIPTION = "Premium Website Development, Graphic Design, and Video Editing services. Elevating brands through thoughtful design and compelling storytelling.";
const DEFAULT_IMAGE = "/attached_assets/hero_bg.png";

export function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
  url,
  type = "website",
}: SEOProps) {
  const fullTitle = title ? `${title} | ${DEFAULT_TITLE}` : DEFAULT_TITLE;

  useEffect(() => {
    document.title = fullTitle;

    const metaTags: Record<string, string> = {
      description,
      "og:title": fullTitle,
      "og:description": description,
      "og:image": image.startsWith("http") ? image : `${window.location.origin}${image}`,
      "og:type": type,
      "twitter:title": fullTitle,
      "twitter:description": description,
      "twitter:image": image.startsWith("http") ? image : `${window.location.origin}${image}`,
    };

    if (url) {
      metaTags["og:url"] = url;
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        canonical.setAttribute("href", url);
      } else {
        const link = document.createElement("link");
        link.rel = "canonical";
        link.href = url;
        document.head.appendChild(link);
      }
    }

    Object.entries(metaTags).forEach(([name, content]) => {
      const isOg = name.startsWith("og:");
      const isTwitter = name.startsWith("twitter:");
      
      let meta = isOg
        ? document.querySelector(`meta[property="${name}"]`)
        : document.querySelector(`meta[name="${name}"]`);

      if (meta) {
        meta.setAttribute("content", content);
      } else {
        meta = document.createElement("meta");
        if (isOg) {
          meta.setAttribute("property", name);
        } else {
          meta.setAttribute("name", name);
        }
        meta.setAttribute("content", content);
        document.head.appendChild(meta);
      }
    });
  }, [fullTitle, description, image, url, type]);

  return null;
}

interface JsonLdOrganizationProps {
  name?: string;
  description?: string;
  url?: string;
  logo?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export function JsonLdOrganization({
  name = "Lumina Creative Agency",
  description = DEFAULT_DESCRIPTION,
  url = typeof window !== "undefined" ? window.location.origin : "",
  logo = "/attached_assets/hero_bg.png",
  email,
  phone,
  address,
}: JsonLdOrganizationProps) {
  useEffect(() => {
    const existingScript = document.querySelector('script[data-jsonld="organization"]');
    if (existingScript) {
      existingScript.remove();
    }

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Organization",
      name,
      description,
      url,
      logo: logo.startsWith("http") ? logo : `${url}${logo}`,
      ...(email && { email }),
      ...(phone && { telephone: phone }),
      ...(address && {
        address: {
          "@type": "PostalAddress",
          streetAddress: address,
        },
      }),
      sameAs: [],
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-jsonld", "organization");
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [name, description, url, logo, email, phone, address]);

  return null;
}

interface JsonLdBreadcrumbProps {
  items: { name: string; url: string }[];
}

export function JsonLdBreadcrumb({ items }: JsonLdBreadcrumbProps) {
  useEffect(() => {
    const existingScript = document.querySelector('script[data-jsonld="breadcrumb"]');
    if (existingScript) {
      existingScript.remove();
    }

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: item.url,
      })),
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-jsonld", "breadcrumb");
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [items]);

  return null;
}

interface JsonLdServiceProps {
  name: string;
  description: string;
  provider?: string;
  image?: string;
}

export function JsonLdService({ name, description, provider = "Lumina Creative Agency", image }: JsonLdServiceProps) {
  useEffect(() => {
    const existingScript = document.querySelector(`script[data-jsonld="service-${name}"]`);
    if (existingScript) {
      existingScript.remove();
    }

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Service",
      name,
      description,
      provider: {
        "@type": "Organization",
        name: provider,
      },
      ...(image && { image }),
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-jsonld", `service-${name}`);
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [name, description, provider, image]);

  return null;
}
