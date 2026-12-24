import type { Metadata } from 'next';
import { landingContent } from '@/landing/content';
import LandingPage from '@/landing/LandingPage';

const { metaTitle, metaDescription } = landingContent.bn;

export const metadata: Metadata = {
    title: metaTitle,
    description: metaDescription,
    openGraph: { title: metaTitle, description: metaDescription, locale: 'bn_BD', type: 'website' }
};

export default function HomePage() {
    return <LandingPage language="bn" />;
}
