import { useEffect } from 'react';
import {
  constructMetadata,
  getBreadcrumbSchema,
  getRootSchema,
  updateDocumentMetadata,
} from '../lib/seo';
import JsonLd from './seo/JsonLd';

function SEO({
  title,
  description,
  image,
  canonicalUrl = '/',
  type = 'website',
  noIndex = false,
  keywords,
  breadcrumbs,
  schema,
}) {
  const metadata = constructMetadata({
    title,
    description,
    image,
    canonicalUrl,
    type,
    noIndex,
    keywords,
  });

  useEffect(() => {
    updateDocumentMetadata(metadata);
  }, [metadata]);

  const breadcrumbSchema = breadcrumbs?.length ? getBreadcrumbSchema(breadcrumbs) : null;

  return (
    <>
      <title>{metadata.title}</title>
      <meta name="description" content={metadata.description} />
      <meta name="keywords" content={metadata.keywords} />
      <meta name="robots" content={metadata.robots} />
      <link rel="canonical" href={metadata.canonical} />

      <meta property="og:type" content={metadata.openGraph.type} />
      <meta property="og:url" content={metadata.openGraph.url} />
      <meta property="og:title" content={metadata.openGraph.title} />
      <meta property="og:description" content={metadata.openGraph.description} />
      <meta property="og:image" content={metadata.openGraph.image} />
      <meta property="og:site_name" content={metadata.openGraph.siteName} />
      <meta property="og:locale" content={metadata.openGraph.locale} />

      <meta name="twitter:card" content={metadata.twitter.card} />
      <meta name="twitter:title" content={metadata.twitter.title} />
      <meta name="twitter:description" content={metadata.twitter.description} />
      <meta name="twitter:image" content={metadata.twitter.image} />

      <JsonLd data={getRootSchema()} />
      {breadcrumbSchema ? <JsonLd data={breadcrumbSchema} /> : null}
      {schema ? <JsonLd data={schema} /> : null}
    </>
  );
}

export default SEO;
