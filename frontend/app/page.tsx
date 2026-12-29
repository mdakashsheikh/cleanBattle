import LandingPage from '@/landing/LandingPage';
import { getLandingMetadata } from '@/landing/seo';

export const metadata = getLandingMetadata('bn');

export default function HomePage() {
    return <LandingPage language="bn" />;
}
