import { SITE_CONFIG } from "@/config/site";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

const ORG_ID = `${SITE_CONFIG.url}/#organization`;
const WEBSITE_ID = `${SITE_CONFIG.url}/#website`;
const PERSON_ID = `${SITE_CONFIG.url}/#author`;
const SOFTWARE_ID = `${SITE_CONFIG.url}/#software`;

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_CONFIG.name,
    alternateName: "Bose UI",
    description: SITE_CONFIG.brandTitle,
    url: SITE_CONFIG.url,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_CONFIG.url}${SITE_CONFIG.logo}`,
    },
    email: SITE_CONFIG.author.email,
    founder: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_CONFIG.author.name,
      url: SITE_CONFIG.author.portfolio,
      sameAs: [
        SITE_CONFIG.author.github,
        SITE_CONFIG.author.linkedin,
        SITE_CONFIG.author.xUrl,
        SITE_CONFIG.author.portfolio,
      ],
    },
    sameAs: [
      SITE_CONFIG.author.repo,
      SITE_CONFIG.author.github,
      SITE_CONFIG.author.linkedin,
      SITE_CONFIG.author.xUrl,
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_CONFIG.name,
    alternateName: "Bose UI",
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    inLanguage: "en-US",
    publisher: {
      "@id": ORG_ID,
    },
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_CONFIG.url}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function buildSoftwareSourceCodeSchema(params: {
  name: string;
  description: string;
  path: string;
  category: string;
  dateModified?: string;
  keywords?: string[];
  programmingLanguage?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: params.name,
    description: params.description,
    url: `${SITE_CONFIG.url}${params.path}`,
    codeRepository: SITE_CONFIG.author.repo,
    programmingLanguage: params.programmingLanguage ?? "TypeScript",
    runtimePlatform: "React",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    license: "https://opensource.org/licenses/MIT",
    isAccessibleForFree: true,
    inLanguage: "en-US",
    ...(params.dateModified ? { dateModified: params.dateModified } : {}),
    ...(params.keywords?.length ? { keywords: params.keywords.join(", ") } : {}),
    author: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_CONFIG.author.name,
      url: SITE_CONFIG.author.portfolio,
    },
    isPartOf: {
      "@type": "SoftwareApplication",
      "@id": SOFTWARE_ID,
      name: SITE_CONFIG.brandTitle,
      url: SITE_CONFIG.url,
    },
  };
}

export function buildCollectionPageSchema(params: {
  name: string;
  description: string;
  path: string;
  numberOfItems?: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: params.name,
    description: params.description,
    url: `${SITE_CONFIG.url}${params.path}`,
    ...(params.numberOfItems !== undefined
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: params.numberOfItems,
          },
        }
      : {}),
    isPartOf: {
      "@type": "WebSite",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
  };
}

export function buildTechArticleSchema(params: {
  headline: string;
  description: string;
  path: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: params.headline,
    description: params.description,
    url: `${SITE_CONFIG.url}${params.path}`,
    ...(params.dateModified ? { dateModified: params.dateModified } : {}),
    author: {
      "@type": "Person",
      name: SITE_CONFIG.author.name,
      url: SITE_CONFIG.author.portfolio,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
  };
}

export function buildBlogPostingSchema(params: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  authorName: string;
  keywords?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: params.headline,
    description: params.description,
    image: `${SITE_CONFIG.url}${SITE_CONFIG.ogImage}`,
    datePublished: params.datePublished,
    dateModified: params.datePublished,
    ...(params.keywords?.length ? { keywords: params.keywords.join(", ") } : {}),
    author: {
      "@type": "Person",
      name: params.authorName,
      url: SITE_CONFIG.author.portfolio,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_CONFIG.url}${SITE_CONFIG.logo}`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_CONFIG.url}${params.path}`,
    },
  };
}

export function buildFaqSchema(faqs: FaqEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function buildWebApplicationSchema(params: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: params.name,
    description: params.description,
    url: `${SITE_CONFIG.url}${params.path}`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}
