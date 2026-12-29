import Link from 'next/link';
import { contact } from './contact';
import { landingContent, type Language } from './content';
import { landingFont } from './font';
import QuoteForm from './QuoteForm';
import { getStructuredData } from './seo';
import ServiceIcon from './ServiceIcon';
import WaterPathImage from './WaterPathImage';

const container = 'mx-auto w-full max-w-6xl px-5 sm:px-8';
const sectionTitle = 'text-3xl leading-snug font-bold text-balance sm:text-4xl sm:leading-snug';

const contactLinks = [
    { label: contact.phone, href: `tel:${contact.phone}` },
    { label: contact.whatsapp && 'WhatsApp', href: `https://wa.me/${contact.whatsapp}` },
    { label: contact.email, href: `mailto:${contact.email}` }
].filter((link) => link.label);

const LandingPage = ({ language }: { language: Language }) => {
    const { nav, otherLanguage, hero, services, signs, steps, form, footer } = landingContent[language];
    const structuredData = getStructuredData(language);

    return (
        <div lang={language} className={`${landingFont.className} bg-white text-lg text-ink`}>
            {structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />}
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
                <div className={`${container} flex h-18 items-center justify-between gap-2 sm:gap-4`}>
                    <a href="#top" className="shrink-0">
                        <img src="/layout/images/logo.png" alt="CleanBattle" width={886} height={246} className="h-7 w-auto sm:h-10" />
                    </a>
                    <nav className="hidden gap-8 text-base font-medium lg:flex">
                        <a href="#services" className="hover:text-navy hover:underline">
                            {nav.services}
                        </a>
                        <a href="#signs" className="hover:text-navy hover:underline">
                            {nav.signs}
                        </a>
                        <a href="#steps" className="hover:text-navy hover:underline">
                            {nav.steps}
                        </a>
                    </nav>
                    <div className="flex items-center gap-1 text-base sm:gap-4">
                        <Link href={otherLanguage.href} hrefLang={language === 'bn' ? 'en' : 'bn'} lang={language === 'bn' ? 'en' : 'bn'} className="px-2 py-2 font-medium text-navy hover:underline">
                            {otherLanguage.label}
                        </Link>
                        <a href="#quote" className="rounded-lg bg-navy px-3 py-2.5 font-semibold sm:px-4 whitespace-nowrap text-white transition-colors hover:bg-ink">
                            {nav.quote}
                        </a>
                    </div>
                </div>
            </header>

            <main id="top">
                <section className="overflow-hidden bg-mist">
                    <div className={`${container} grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16`}>
                        <div>
                            <h1 className="text-4xl leading-tight font-bold sm:text-5xl sm:leading-tight xl:text-6xl xl:leading-tight">
                                <span className="block">{hero.title[0]}</span>
                                <span className="block text-navy">{hero.title[1]}</span>
                            </h1>
                            <p className="mt-5 max-w-xl leading-relaxed text-slate-700">{hero.text}</p>
                            <div className="mt-8 flex flex-wrap gap-4">
                                <a href="#quote" className="rounded-lg bg-navy px-7 py-3.5 font-semibold text-white transition-colors hover:bg-ink">
                                    {hero.primary}
                                </a>
                                <a href="#services" className="rounded-lg border-2 border-navy px-7 py-3 font-semibold text-navy transition-colors hover:bg-white">
                                    {hero.secondary}
                                </a>
                            </div>
                        </div>
                        <div className="mx-auto w-full max-w-lg">
                            <WaterPathImage alt={hero.imageAlt} />
                        </div>
                    </div>
                </section>

                <section id="services" className="scroll-mt-18 py-16 sm:py-24">
                    <div className={container}>
                        <h2 className={sectionTitle}>{services.title}</h2>
                        <p className="mt-3 text-slate-700">{services.text}</p>
                        <div className="mt-10 grid gap-6 md:grid-cols-2">
                            {services.main.map(({ icon, title, text }) => (
                                <article key={icon} className="rounded-2xl bg-navy p-8 text-white">
                                    <ServiceIcon name={icon} className="size-16 text-sky" />
                                    <h3 className="mt-5 text-2xl font-bold">{title}</h3>
                                    <p className="mt-2 leading-relaxed text-indigo-50">{text}</p>
                                </article>
                            ))}
                        </div>
                        <ul className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                            {services.more.map(({ icon, title, text }) => (
                                <li key={icon} className="flex gap-4 lg:flex-col lg:gap-3">
                                    <ServiceIcon name={icon} className="size-12 shrink-0 text-navy" />
                                    <div>
                                        <h3 className="text-xl font-bold">{title}</h3>
                                        <p className="text-base leading-relaxed text-slate-700">{text}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section id="signs" className="scroll-mt-18 bg-mist py-16 sm:py-24">
                    <div className={`${container} grid gap-10 lg:grid-cols-5`}>
                        <div className="lg:col-span-2">
                            <h2 className={sectionTitle}>{signs.title}</h2>
                            <p className="mt-3 text-slate-700">{signs.text}</p>
                        </div>
                        <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-3">
                            {signs.items.map(({ title, text }) => (
                                <div key={title} className="border-t-2 border-sky py-5">
                                    <dt className="text-xl font-bold">{title}</dt>
                                    <dd className="mt-1 leading-relaxed text-slate-700">{text}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section id="steps" className="scroll-mt-18 py-16 sm:py-24">
                    <div className={container}>
                        <h2 className={sectionTitle}>{steps.title}</h2>
                        <ol className="mt-10 grid gap-8 md:grid-cols-3">
                            {steps.items.map(({ title, text }, i) => (
                                <li key={title} className="flex gap-4">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-sky text-xl font-bold text-navy">{(i + 1).toLocaleString(language)}</span>
                                    <div>
                                        <h3 className="text-xl font-bold">{title}</h3>
                                        <p className="mt-1 leading-relaxed text-slate-700">{text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section id="quote" className="scroll-mt-18 bg-navy py-16 text-white sm:py-24">
                    <div className={`${container} grid gap-10 lg:grid-cols-5`}>
                        <div className="lg:col-span-2">
                            <h2 className={sectionTitle}>{form.title}</h2>
                            <p className="mt-3 leading-relaxed text-indigo-50">{form.text}</p>
                            {contactLinks.length > 0 && (
                                <div className="mt-8">
                                    <p className="font-semibold">{form.call}</p>
                                    <ul className="mt-2 flex flex-col gap-2">
                                        {contactLinks.map(({ label, href }) => (
                                            <li key={href}>
                                                <a href={href} className="text-xl font-bold underline underline-offset-4">
                                                    {label}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                        <div className="lg:col-span-3">
                            <QuoteForm text={form} />
                        </div>
                    </div>
                </section>
            </main>

            <footer className="py-10 text-base text-slate-700">
                <div className={`${container} flex flex-wrap items-center justify-between gap-6`}>
                    <div>
                        <img src="/layout/images/logo.png" alt="CleanBattle" width={886} height={246} loading="lazy" className="h-8 w-auto" />
                        <p className="mt-3">{footer}</p>
                    </div>
                    <p>© {new Date().getFullYear()} CleanBattle · Nitto Digital</p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
