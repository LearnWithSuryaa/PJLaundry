import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import FullScreenSection from './FullScreenSection.jsx';

const TONE_CONFIG = {
    green: {
        Icon: CheckCircle2,
        card: 'border-emerald-200/90 bg-emerald-50/75',
        badge: 'border-emerald-300/80 bg-emerald-100/90 text-emerald-900',
        iconColor: 'text-emerald-700',
        divider: 'border-emerald-900/12',
    },
    yellow: {
        Icon: AlertTriangle,
        card: 'border-amber-200/90 bg-amber-50/78',
        badge: 'border-amber-300/80 bg-amber-100/90 text-amber-900',
        iconColor: 'text-amber-700',
        divider: 'border-amber-900/12',
    },
    red: {
        Icon: XCircle,
        card: 'border-rose-200/90 bg-rose-50/75',
        badge: 'border-rose-300/80 bg-rose-100/90 text-rose-900',
        iconColor: 'text-rose-700',
        divider: 'border-rose-900/12',
    },
};

function CareRulesSection({ careFlags, customerGuidelines }) {
    return (
        <FullScreenSection
            id="aturan-cuci"
            className="fresh-section-tint relative border-t border-ink/8 py-16 sm:py-22"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
                <div className="mb-10 max-w-2xl">
                    <p className="section-kicker text-[#0369a1]">Kenali sebelum menyerahkan</p>
                    <h2 className="section-title text-ink">Panduan &amp; Aturan Cuci</h2>
                    <p className="section-description">
                        Kami mengelompokkan bahan berdasarkan tingkat keamanannya. Untuk bahan berisiko, sampaikan kondisinya kepada staf sebelum proses dimulai.
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    {careFlags.map((flag) => {
                        const tone = TONE_CONFIG[flag.tone] ?? TONE_CONFIG.green;
                        const ToneIcon = tone.Icon;

                        return (
                            <article
                                key={flag.tone}
                                className={`flex flex-col rounded-3xl border p-6 text-ink backdrop-blur-md shadow-[0_12px_30px_-14px_rgba(13,34,51,0.12)] transition-transform duration-200 hover:-translate-y-1 ${tone.card}`}
                            >
                                <div className="mb-4 flex items-center justify-between gap-2">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${tone.badge}`}
                                    >
                                        <ToneIcon className={`h-3.5 w-3.5 ${tone.iconColor}`} aria-hidden="true" />
                                        <span>{flag.label}</span>
                                    </span>
                                </div>

                                <h3 className="font-display text-2xl font-semibold leading-snug text-ink">
                                    {flag.title}
                                </h3>

                                <ul className="mt-4 grid gap-2">
                                    {flag.items.map((item) => (
                                        <li
                                            key={item}
                                            className={`border-t pt-2.5 text-sm leading-relaxed text-ink/90 ${tone.divider}`}
                                        >
                                            {item}
                                        </li>
                                    ))}
                                </ul>

                                <div className={`mt-5 border-t pt-4 ${tone.divider}`}>
                                    <h4 className="text-xs font-bold tracking-wider uppercase text-muted">
                                        Penanganan
                                    </h4>
                                    <ul className="mt-2 grid gap-1.5">
                                        {flag.handling.map((item) => (
                                            <li
                                                key={item}
                                                className="text-sm leading-relaxed text-muted"
                                            >
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {flag.notice && (
                                    <p
                                        className={`mt-auto pt-4 text-sm font-bold leading-relaxed text-ink`}
                                    >
                                        <span className="block rounded-xl bg-white/75 px-3.5 py-2.5">
                                            {flag.notice}
                                        </span>
                                    </p>
                                )}
                            </article>
                        );
                    })}
                </div>

                {customerGuidelines?.length > 0 && (
                    <div className="mt-12 border-t border-ink/10 pt-8">
                        <div className="mb-5 flex items-center gap-2.5">
                            <Info className="h-5 w-5 text-[#0369a1]" aria-hidden="true" />
                            <h3 className="font-display text-2xl font-semibold text-ink">
                                Panduan tambahan untuk pelanggan
                            </h3>
                        </div>
                        <div className="glass-panel grid gap-4 rounded-3xl p-5 sm:p-6 md:grid-cols-3 md:divide-x md:divide-ink/10">
                            {customerGuidelines.map((guideline, index) => (
                                <article
                                    key={guideline.title}
                                    className="pt-4 first:pt-0 md:px-5 md:pt-0 md:first:pl-0 md:last:pr-0"
                                >
                                    <span className="font-display text-sm font-bold text-[#0369a1]">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    <h4 className="mt-1 font-bold text-ink">{guideline.title}</h4>
                                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                        {guideline.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </FullScreenSection>
    );
}

export default CareRulesSection;
