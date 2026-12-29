import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import FullScreenSection from './FullScreenSection.jsx';

function FaqSection({ questions, whatsappUrl }) {
    const questionsAreInvalid = !Array.isArray(questions);
    const hasQuestions = !questionsAreInvalid && questions.length > 0;
    const [openQuestionIndex, setOpenQuestionIndex] = useState(0);

    return (
        <FullScreenSection
            id="faq"
            aria-labelledby="faq-title"
            className="fresh-section-tint border-t border-ink/8 py-16 sm:py-22"
        >
            <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-[0.78fr_1.22fr] md:gap-12 lg:px-10">
                <div className="max-w-xl md:sticky md:top-28 md:self-start">
                    <p className="section-kicker text-[#0369a1]">Sebelum order</p>
                    <h2 id="faq-title" className="section-title text-ink">
                        Pertanyaan yang sering diajukan
                    </h2>
                    <p className="section-description">
                        Temukan informasi mengenai layanan, durasi pengerjaan, biaya antar-jemput, dan ketentuan laundry PJ Laundry.
                    </p>
                    {whatsappUrl && (
                        <div className="glass-panel mt-6 rounded-2xl p-5">
                            <p className="text-sm font-bold text-ink">
                                Pertanyaan Anda belum terjawab?
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-muted">
                                Tim PJ Laundry siap membantu cek jenis bahan, estimasi selesai, atau jadwal antar-jemput.
                            </p>
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-fresh-primary tactile-press mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                            >
                                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                                <span>Tanya via WhatsApp</span>
                            </a>
                        </div>
                    )}
                </div>

                {questionsAreInvalid ? (
                    <p
                        role="alert"
                        className="glass-panel rounded-2xl p-6 text-sm leading-relaxed text-muted"
                    >
                        Informasi FAQ tidak dapat ditampilkan saat ini.
                    </p>
                ) : hasQuestions ? (
                    <div className="flex flex-col gap-3">
                        {questions.map((item, index) => {
                            const isOpen = openQuestionIndex === index;
                            const answerId = `faq-answer-${index}`;

                            return (
                                <div
                                    key={item.question}
                                    data-open={isOpen}
                                    className={`glass-card overflow-hidden rounded-2xl transition-colors duration-200 ${
                                        isOpen ? 'border-sky-300/70 bg-white/88' : ''
                                    }`}
                                >
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        aria-controls={answerId}
                                        onClick={() => {
                                            setOpenQuestionIndex((currentIndex) =>
                                                currentIndex === index ? null : index,
                                            );
                                        }}
                                        className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-ink focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[#0284c7] sm:text-base"
                                    >
                                        <span>{item.question}</span>
                                        <span
                                            aria-hidden="true"
                                            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all duration-300 ${
                                                isOpen
                                                    ? 'rotate-180 bg-sky-100 text-[#0369a1]'
                                                    : 'bg-ink/5 text-ink/70'
                                            }`}
                                        >
                                            <ChevronDown className="h-4 w-4" strokeWidth={2.2} />
                                        </span>
                                    </button>

                                    <div
                                        id={answerId}
                                        aria-hidden={!isOpen}
                                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${
                                            isOpen
                                                ? 'grid-rows-[1fr] opacity-100'
                                                : 'grid-rows-[0fr] opacity-0'
                                        }`}
                                    >
                                        <div className="min-h-0 overflow-hidden">
                                            <div className="space-y-3 border-t border-ink/8 px-5 pt-4 pb-5 text-sm leading-relaxed text-muted">
                                                <p>{item.answer}</p>

                                                {item.details && item.list_type === 'ordered' && (
                                                    <ol className="list-decimal space-y-1.5 pl-5">
                                                        {item.details.map((detail) => (
                                                            <li key={detail}>{detail}</li>
                                                        ))}
                                                    </ol>
                                                )}

                                                {item.details && item.list_type !== 'ordered' && (
                                                    <ul className="list-disc space-y-1.5 pl-5">
                                                        {item.details.map((detail) => (
                                                            <li key={detail}>{detail}</li>
                                                        ))}
                                                    </ul>
                                                )}

                                                {item.schedule && (
                                                    <dl className="grid gap-2 rounded-xl bg-sky-50/75 p-3.5 text-ink sm:grid-cols-[minmax(0,1fr)_auto]">
                                                        {item.schedule.map((entry) => (
                                                            <div
                                                                key={entry.days}
                                                                className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-ink/10 pt-2 first:border-t-0 first:pt-0 sm:contents"
                                                            >
                                                                <dt className="font-semibold">
                                                                    {entry.days}
                                                                </dt>
                                                                <dd className="m-0 font-medium text-muted">
                                                                    {entry.hours}
                                                                </dd>
                                                            </div>
                                                        ))}
                                                    </dl>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p
                        role="status"
                        className="glass-panel rounded-2xl p-6 text-sm leading-relaxed text-muted"
                    >
                        Informasi FAQ belum tersedia saat ini.
                    </p>
                )}
            </div>
        </FullScreenSection>
    );
}

export default FaqSection;
