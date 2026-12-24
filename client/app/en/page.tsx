import type { Metadata } from 'next';
import { landingContent } from '@/landing/content';
import LandingPage from '@/landing/LandingPage';

const { metaTitle, metaDescription } = landingContent.en;

export const metadata: Metadata = {
    title: metaTitle,
    description: metaDescription,
    openGraph: { title: metaTitle, description: metaDescription, locale: 'en_US', type: 'website' }
};

export default function EnglishHomePage() {
    return <LandingPage language="en" />;
}
