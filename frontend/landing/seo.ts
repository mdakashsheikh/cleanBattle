import type { Metadata } from 'next';
import { contact } from './contact';
import { landingContent, type Language } from './content';
import { siteUrl } from './siteUrl';

export const landingPaths: Record<Language, string> = { bn: '/', en: '/en/' };

/** Tells search engines that both pages are the same page in another language. */
export const getLanguageUrls = (base: string) => ({
    bn: base + landingPaths.bn,
    en: base + landingPaths.en
});

export function getLandingMetadata(language: Language): Metadata {
    const { metaTitle: title, metaDescription: description } = landingContent[language];

    return {
        title,
        description,
        ...(siteUrl && {
            alternates: {
                canonical: siteUrl + landingPaths[language],
                languages: { ...getLanguageUrls(siteUrl), 'x-default': siteUrl + landingPaths.bn }
            }
        }),
        openGraph: {
            title,
            description,
            siteName: 'CleanBattle',
            type: 'website',
            locale: language === 'bn' ? 'bn_BD' : 'en_US',
            alternateLocale: language === 'bn' ? 'en_US' : 'bn_BD',
            ...(siteUrl && { url: siteUrl + landingPaths[language] })
        },
        twitter: { card: 'summary_large_image', title, description }
    };
}

/** Facts about the company for search engines. Only what the page itself says. */
export function getStructuredData(language: Language) {
    if (!siteUrl) return null;

    const { metaDescription, services } = landingContent[language];
    const organization = `${siteUrl}/#organization`;

    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Organization',
                '@id': organization,
                name: 'CleanBattle',
                url: `${siteUrl}/`,
                logo: `${siteUrl}/layout/images/logo.png`,
                description: metaDescription,
                telephone: contact.phone || undefined,
                email: contact.email || undefined
            },
            { '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: 'CleanBattle', url: `${siteUrl}/`, inLanguage: ['bn', 'en'], publisher: { '@id': organization } },
            ...[...services.main, ...services.more].map(({ seoName, text }) => ({
                '@type': 'Service',
                name: seoName,
                description: text,
                provider: { '@id': organization },
                areaServed: { '@type': 'City', name: 'Dhaka' }
            }))
        ]
    };
}
