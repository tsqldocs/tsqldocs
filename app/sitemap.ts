import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { blogSlug, getBlogPosts } from '@/lib/blog-source';
import { errorSlug, getErrorPages } from '@/lib/error-source';
import { siteUrl } from '@/lib/shared';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  // /fix, /errors, and /blog are the only static pages outside content/docs —
  // their per-entry routes (content/errors, content/blog) are appended below
  // so each URL appears exactly once.
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/fix`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/errors`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/blog`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/cheatsheet`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/tutorials`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/dialects`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/interview-questions`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/tools/type-precedence`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/tools/execution-plan-explainer`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/pricing`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/about`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${siteUrl}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${siteUrl}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  const docsRoutes: MetadataRoute.Sitemap = source.getPages().map((page) => ({
    url: `${siteUrl}${page.url}`,
    changeFrequency: 'monthly',
    priority:
      page.url === '/docs'
        ? 0.9 // the docs landing page
        : page.slugs.length <= 1
          ? 0.8 // section index pages (/docs/recipes, /docs/functions, ...)
          : 0.7, // leaf reference/recipe pages
  }));

  const blogRoutes: MetadataRoute.Sitemap = getBlogPosts().map((post) => ({
    url: `${siteUrl}/blog/${blogSlug(post.info.path)}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const errorRoutes: MetadataRoute.Sitemap = getErrorPages().map((entry) => ({
    url: `${siteUrl}/fix/${errorSlug(entry.info.path)}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...docsRoutes, ...blogRoutes, ...errorRoutes];
}
