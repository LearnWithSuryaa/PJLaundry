import { useState } from 'react';
import { ClipboardCheck, ListFilter, MessageCircle, Shirt, WashingMachine } from 'lucide-react';
import FullScreenSection from './FullScreenSection.jsx';
import SoapBubbles from './SoapBubbles.jsx';

const stepIcons = [ClipboardCheck, ListFilter, WashingMachine, Shirt, MessageCircle];

function ProcessSection({ steps }) {
    const [activeStep, setActiveStep] = useState(0);
    const progressPercent =
        steps.length > 1 ? (activeStep / (steps.length - 1)) * 100 : 0;

    return (
        <FullScreenSection
            id="alur"
            className="relative border-t border-ink/8 py-16 sm:py-24"
            aria-labelledby="process-title"
        >
            <SoapBubbles variant="subtle" />

            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
                <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div className="max-w-2xl">
                        <p className="section-kicker text-[#0369a1]">
                            Dari serah terima sampai pengambilan
                        </p>
                        <h2 id="process-title" className="section-title text-ink">
                            Alur layanan
                        </h2>
                        <p className="section-description">
                            Setiap pakaian ditangani secara terstruktur, mulai dari pencatatan hingga cucian rapi dan siap diambil atau diantar.
                        </p>
                    </div>
                    <p className="text-xs font-bold text-[#0369a1]">
                        Tahap {activeStep + 1} dari {steps.length} · Ketuk kartu untuk sorot
                    </p>
                </div>

                {/* Desktop horizontal progress track */}
                <div className="relative mb-6 hidden lg:block" aria-hidden="true">
                    <div className="h-1.5 w-full rounded-full bg-sky-100" />
                    <div
                        className="absolute top-0 left-0 h-1.5 rounded-full bg-gradient-to-r from-[#0369a1] to-[#38bdf8] transition-all duration-300"
                        style={{ width: `${Math.max(10, progressPercent)}%` }}
                    />
                </div>

                <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {steps.map((step, index) => {
                        const StepIcon = stepIcons[index] ?? ClipboardCheck;
                        const isActive = activeStep === index;
                        const isPassed = index < activeStep;

                        return (
                            <li key={step.title} className="relative flex flex-col">
                                <button
                                    type="button"
                                    onClick={() => setActiveStep(index)}
                                    aria-pressed={isActive}
                                    className={`glass-card glass-sheen tactile-press flex h-full w-full flex-col rounded-2xl p-5 text-left hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                                        isActive ? 'glass-card--selected animate-tactile-pop' : ''
                                    }`}
                                >
                                    <div className="mb-4 flex w-full items-center justify-between gap-2">
                                        <span
                                            className={`grid h-12 w-12 place-items-center rounded-2xl border transition-colors ${
                                                isActive
                                                    ? 'border-[#0284c7] bg-[#0284c7] text-white'
                                                    : isPassed
                                                      ? 'border-sky-300 bg-sky-100 text-[#0369a1]'
                                                      : 'border-sky-200/90 bg-sky-50/90 text-[#0369a1]'
                                            }`}
                                            aria-hidden="true"
                                        >
                                            <StepIcon size={22} strokeWidth={1.9} />
                                        </span>
                                        <span
                                            className={`font-display text-2xl font-semibold tabular-nums transition-colors ${
                                                isActive ? 'text-[#0369a1]' : 'text-sky-900/25'
                                            }`}
                                        >
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                    </div>

                                    <h3 className="text-base font-bold leading-snug text-ink">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-muted">
                                        {step.description}
                                    </p>
                                </button>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </FullScreenSection>
    );
}

export default ProcessSection;
