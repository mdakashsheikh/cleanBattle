import LandingPage from '@/landing/LandingPage';
import { getLandingMetadata } from '@/landing/seo';

export const metadata = getLandingMetadata('en');

export default function EnglishHomePage() {
    return <LandingPage language="en" />;
}
