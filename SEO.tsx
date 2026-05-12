import { Helmet } from "react-helmet-async";

const SITE_NAME = "Guided NZ Tours & Transfers";
const BASE_URL = "https://www.guidednz.com";
const DEFAULT_IMAGE = "https://www.guidednz.com/og-default.jpg";

interface SEOProps {
  title: string;
  description: string;
  /** Relative path, e.g. "/tours" or "/" */
  path?: string;
  /** Absolute URL to OG image */
  image?: string;
  /** JSON-LD schema objects to inject */
  schema?: object | object[];
  /** Override the og:type (default: "website") */
  type?: string;
  /** Additional keywords beyond the site defaults */
  keywords?: string;
  /** Set to true for pages that should not be indexed */
  noIndex?: boolean;
}

const DEFAULT_KEYWORDS =
  "Queenstown private tours, Queenstown transfers, ski transfers Queenstown, Coronet Peak transfers, Remarkables transfers, Cardrona transfers, Milford Sound tour, Mount Cook tour, Glenorchy tour, Queenstown airport transfer, private guided tours New Zealand, Queenstown car rental, Queenstown accommodation";

export default function SEO({
  title,
  description,
  path = "/",
  image = DEFAULT_IMAGE,
  schema,
  type = "website",
  keywords,
  noIndex = false,
}: SEOProps) {
  const canonical = `${BASE_URL}${path}`;
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const allKeywords = keywords
    ? `${keywords}, ${DEFAULT_KEYWORDS}`
    : DEFAULT_KEYWORDS;

  const schemas = schema
    ? Array.isArray(schema)
      ? schema
      : [schema]
    : [];

  return (
    <Helmet>
      {/* Primary */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={allKeywords} />
      <link rel="canonical" href={canonical} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_NZ" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* JSON-LD schemas */}
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  );
}
