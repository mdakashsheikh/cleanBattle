import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    reactStrictMode: false,
    trailingSlash: true,
    // The layout styles still use Sass @import.
    sassOptions: { silenceDeprecations: ['import'] }
};

export default nextConfig;
