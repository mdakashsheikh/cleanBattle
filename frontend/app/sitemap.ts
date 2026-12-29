import type { MetadataRoute } from 'next';
import { getLanguageUrls } from '@/landing/seo';
import { siteUrl } from '@/landing/siteUrl';

export default function sitemap(): MetadataRoute.Sitemap {
    if (!siteUrl) return [];

    const languages = getLanguageUrls(siteUrl);
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
}
