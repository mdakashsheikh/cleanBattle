const withoutSlash = (url: string) => url.replace(/\/+$/, '');

function findSiteUrl() {
    if (process.env.SITE_URL) return withoutSlash(process.env.SITE_URL);
    // Set by Vercel: the main domain of the project.
    if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
    if (process.env.NODE_ENV !== 'production') return 'http://localhost:3000';

    console.warn('SITE_URL is not set, so search engines get no sitemap and no main address of each page.');
    return null;
}

/** The address of the website, without a slash at the end. Empty when it is not known. */
export const siteUrl = findSiteUrl();
