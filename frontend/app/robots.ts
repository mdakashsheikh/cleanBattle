import type { MetadataRoute } from 'next';
import { siteUrl } from '@/landing/siteUrl';

export default function robots(): MetadataRoute.Robots {
    return {
        // The admin panel is not blocked here: a crawler has to open it to see its "noindex".
        rules: { userAgent: '*', allow: '/', disallow: '/api/' },
        ...(siteUrl && { sitemap: `${siteUrl}/sitemap.xml` })
    };
}
