import Link from 'next/link';
import { contact } from './contact';
import { landingContent, type Language } from './content';
import { landingFont } from './font';
import QuoteForm from './QuoteForm';
import { getStructuredData } from './seo';
import ServiceIcon from './ServiceIcon';
import TankCompare from './TankCompare';
import WaterPathImage from './WaterPathImage';
import Wave from './Wave';

const container = 'mx-auto w-full max-w-7xl px-5 sm:px-8';
const sectionTitle = 'text-3xl leading-snug font-bold text-balance sm:text-5xl sm:leading-snug';

/** Items further along a row finish appearing a little later. */
const stagger = (i: number) => ({ animationRangeEnd: `cover ${20 + i * 4}%` });

const contactLinks = [
    { label: contact.phone, href: `tel:${contact.phone}` },
    { label: contact.whatsapp && 'WhatsApp', href: `https://wa.me/${contact.whatsapp}` },
    { label: contact.email, href: `mailto:${contact.email}` }
].filter((link) => link.label);

const LandingPage = ({ language }: { language: Language }) => {
    const { nav, otherLanguage, hero, services, compare, places, signs, steps, faq, form, footer } = landingContent[language];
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
                        <a href="#faq" className="hover:text-navy hover:underline">
                            {nav.faq}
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
                <section className="relative flex overflow-clip bg-mist lg:min-h-[calc(100svh-4.5rem)]">
                    <div className={`${container} grid items-center gap-10 pt-12 pb-28 lg:grid-cols-2 lg:pt-14 lg:pb-36`}>
                        <div>
                            <h1 className="text-4xl leading-tight font-bold sm:text-6xl sm:leading-tight xl:text-7xl xl:leading-tight">
                                <span className="block motion-safe:animate-rise-in">{hero.title[0]}</span>
                                <span className="block text-navy motion-safe:animate-rise-in [animation-delay:120ms]">{hero.title[1]}</span>
                            </h1>
                            <p className="mt-6 max-w-xl leading-relaxed text-slate-700 motion-safe:animate-rise-in [animation-delay:240ms] sm:text-xl sm:leading-relaxed">{hero.text}</p>
                            <div className="mt-9 flex flex-wrap gap-4 motion-safe:animate-rise-in [animation-delay:360ms]">
                                <a href="#quote" className="rounded-lg bg-navy px-7 py-3.5 font-semibold text-white transition-colors hover:bg-ink">
                                    {hero.primary}
                                </a>
                                <a href="#services" className="rounded-lg border-2 border-navy px-7 py-3 font-semibold text-navy transition-colors hover:bg-white">
                                    {hero.secondary}
                                </a>
                            </div>
                        </div>
                        <div className="mx-auto w-full max-w-lg motion-safe:animate-rise-in [animation-delay:200ms] lg:max-w-2xl">
                            <WaterPathImage alt={hero.imageAlt} />
                        </div>
                    </div>
                    <Wave className="h-14 text-white sm:h-20" />
                </section>

                <section id="services" className="scroll-mt-18 py-16 sm:py-24">
                    <div className={container}>
                        <h2 className={`${sectionTitle} reveal`}>{services.title}</h2>
                        <p className="mt-3 text-slate-700">{services.text}</p>
                        <div className="mt-10 grid gap-6 md:grid-cols-2">
                            {services.main.map(({ icon, title, text }) => (
                                <article key={icon} className="reveal relative overflow-clip rounded-2xl bg-navy p-8 pb-24 text-white sm:p-10 sm:pb-28">
                                    <ServiceIcon name={icon} className="size-20 text-sky" />
                                    <h3 className="mt-6 text-3xl font-bold">{title}</h3>
                                    <p className="mt-2 leading-relaxed text-indigo-50">{text}</p>
                                    <Wave className="h-14 text-sky" />
                                </article>
                            ))}
                        </div>
                        <ul className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                            {services.more.map(({ icon, title, text }, i) => (
                                <li key={icon} style={stagger(i)} className="reveal flex gap-4 lg:flex-col lg:gap-3">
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

                <section className="bg-ink py-16 text-white sm:py-28">
                    <div className={`${container} grid items-center gap-10 lg:grid-cols-5 lg:gap-16`}>
                        <div className="reveal lg:col-span-2">
                            <h2 className={sectionTitle}>{compare.title}</h2>
                            <p className="mt-4 leading-relaxed text-indigo-50">{compare.text}</p>
                            <ul className="mt-6 grid gap-3">
                                {compare.points.map((point) => (
                                    <li key={point} className="flex items-center gap-3 text-xl font-semibold">
                                        <svg viewBox="0 0 24 24" className="size-6 shrink-0 fill-sky" aria-hidden>
                                            <path d="M12 2c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 2-7 7-13z" />
                                        </svg>
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="lg:col-span-3">
                            <TankCompare before={compare.before} after={compare.after} label={compare.slider} />
                        </div>
                    </div>
                </section>

                <section className="py-16 sm:py-24">
                    <div className={container}>
                        <h2 className={`${sectionTitle} reveal`}>{places.title}</h2>
                        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {places.items.map(({ icon, title, text }, i) => (
                                <li key={icon} style={stagger(i)} className="reveal rounded-2xl bg-mist p-7 transition-transform duration-300 motion-safe:hover:-translate-y-2">
                                    <ServiceIcon name={icon} className="size-14 text-navy" />
                                    <h3 className="mt-5 text-2xl font-bold">{title}</h3>
                                    <p className="mt-1 text-base leading-relaxed text-slate-700">{text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section id="signs" className="scroll-mt-18 bg-mist py-16 sm:py-28">
                    <div className={`${container} grid gap-10 lg:grid-cols-5`}>
                        <div className="reveal lg:col-span-2">
                            <h2 className={sectionTitle}>{signs.title}</h2>
                            <p className="mt-3 text-slate-700">{signs.text}</p>
                        </div>
                        <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-3">
                            {signs.items.map(({ title, text }, i) => (
                                <div key={title} style={stagger(i % 2)} className="reveal border-t-2 border-sky py-7">
                                    <dt className="text-xl font-bold">{title}</dt>
                                    <dd className="mt-1 leading-relaxed text-slate-700">{text}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section id="steps" className="scroll-mt-18 py-16 sm:py-24">
                    <div className={container}>
                        <h2 className={`${sectionTitle} reveal`}>{steps.title}</h2>
                        <ol className="relative mt-12 grid gap-8 md:grid-cols-3">
                            {/* The pipe that joins the steps. It ends at the last number. */}
                            <li
                                role="presentation"
                                aria-hidden
                                className="absolute top-6 left-0 hidden h-3 w-[calc(66.67%+2rem)] border-y-2 border-navy bg-[repeating-linear-gradient(90deg,var(--color-sky)_0_22px,#bfe8fa_22px_38px)] motion-safe:animate-pipe-flow md:block"
                            />
                            {steps.items.map(({ title, text }, i) => (
                                <li key={title} style={stagger(i)} className="reveal relative flex gap-4 md:flex-col md:gap-6">
                                    <span className="flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-navy bg-white text-2xl font-bold text-navy">{(i + 1).toLocaleString(language)}</span>
                                    <div>
                                        <h3 className="text-xl font-bold">{title}</h3>
                                        <p className="mt-1 leading-relaxed text-slate-700">{text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section id="faq" className="relative scroll-mt-18 overflow-clip bg-mist pt-16 pb-32 sm:pt-24 sm:pb-44">
                    <div className={`${container} grid gap-10 lg:grid-cols-5`}>
                        <h2 className={`${sectionTitle} reveal lg:col-span-2`}>{faq.title}</h2>
                        <div className="lg:col-span-3">
                            {faq.items.map(({ title, text }) => (
                                <details key={title} className="group border-b-2 border-sky/40">
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-xl font-bold hover:text-navy [&::-webkit-details-marker]:hidden">
                                        {title}
                                        <svg viewBox="0 0 24 24" className="size-6 shrink-0 text-navy transition-transform group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
                                            <path d="M12 5v14M5 12h14" />
                                        </svg>
                                    </summary>
                                    <p className="pb-6 leading-relaxed text-slate-700 motion-safe:animate-rise-in">{text}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                    <Wave className="h-14 text-navy sm:h-20" />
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
