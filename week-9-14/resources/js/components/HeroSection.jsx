import { Calculator, Clock, MapPin, ShoppingBag, Truck } from 'lucide-react';
import FullScreenSection from './FullScreenSection.jsx';
import SoapBubbles from './SoapBubbles.jsx';

function HeroSection({ profile }) {
    const primaryHours = profile.hours?.[0];

    return (
        <FullScreenSection id="beranda" fullHeight className="overflow-hidden">
            <SoapBubbles variant="hero" />

            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16 lg:px-10">
                <div className="grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-12 lg:gap-16">
                    <div className="hero-copy">
                        <a
                            href="#outlet"
                            className="glass-badge tactile-press mb-5 inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[#0369a1] no-underline transition hover:bg-white/95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                        >
                            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{profile.branches.join(' · ')}</span>
                        </a>

                        <h1 className="hero-title max-w-2xl font-semibold tracking-tight text-ink">
                            Cuci bersih,
                            <br />
                            <span className="text-[#0369a1]">tanpa drama.</span>
                        </h1>

                        {profile.tagline && (
                            <p className="mt-4 font-display text-lg font-semibold text-[#15486b] sm:text-xl">
                                {profile.tagline}
                            </p>
                        )}

                        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                            Pilih layanan laundry sesuai kebutuhan Anda, hitung perkiraan biaya langsung,
                            lalu pesan online atau serahkan cucian di outlet PJ Laundry Bojonegoro.
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-3.5">
                            <a
                                className="btn-fresh-primary tactile-press inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0284c7] sm:text-base"
                                href="/pesan"
                            >
                                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                                <span>Pesan Online</span>
                            </a>
                            <a
                                className="btn-fresh-secondary tactile-press inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0284c7] sm:text-base"
                                href="#kalkulator"
                            >
                                <Calculator className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
                                <span>Hitung Estimasi</span>
                            </a>
                        </div>
                    </div>

                    {/* Visual Showcase Glass Card */}
                    <div
                        className="hero-art relative mx-auto flex w-full max-w-md items-center justify-center py-4 sm:max-w-lg"
                        aria-label="Logo dan estimasi layanan PJ Laundry"
                    >
                        <div
                            className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-sky-300/45 via-white/60 to-amber-200/50 blur-2xl"
                            aria-hidden="true"
                        />

                        <div className="glass-panel glass-sheen relative z-10 flex w-full max-w-sm flex-col items-center rounded-[2rem] px-6 py-8 text-center sm:px-8 sm:py-9">
                            <span className="rounded-full border border-sky-200/80 bg-sky-50/90 px-3.5 py-1 text-[0.7rem] font-bold tracking-wider uppercase text-[#0369a1]">
                                Cucian Harian &amp; Satuan
                            </span>

                            <div className="my-5 flex h-44 w-44 items-center justify-center rounded-full bg-white/85 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_30px_-14px_rgba(2,132,199,0.28)] sm:h-48 sm:w-48">
                                <img
                                    className="max-h-full max-w-full object-contain"
                                    src={profile.logo_url}
                                    alt="Logo PJ Laundry"
                                    width="512"
                                    height="459"
                                    fetchPriority="high"
                                    decoding="async"
                                />
                            </div>

                            <p className="font-display text-xl font-semibold text-ink">
                                Dari kiloan sampai karpet
                            </p>
                            <p className="mt-1 text-sm text-muted">
                                Dikerjakan rapi, bersih, dan wangi siap pakai.
                            </p>

                            <div className="mt-5 grid w-full grid-cols-2 gap-3">
                                <div className="rounded-2xl border border-amber-200/90 bg-amber-50/85 px-3.5 py-2.5 text-left">
                                    <span className="block text-[0.68rem] font-bold tracking-wider uppercase text-amber-800">
                                        Express
                                    </span>
                                    <strong className="mt-0.5 block font-display text-lg font-semibold text-ink">
                                        3-5 jam
                                    </strong>
                                </div>
                                <div className="rounded-2xl border border-sky-200/90 bg-sky-50/85 px-3.5 py-2.5 text-left">
                                    <span className="block text-[0.68rem] font-bold tracking-wider uppercase text-[#0369a1]">
                                        Reguler
                                    </span>
                                    <strong className="mt-0.5 block font-display text-lg font-semibold text-ink">
                                        1-2 hari
                                    </strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Quick Info Glass Strip */}
                <div className="glass-panel mt-10 grid gap-3 rounded-2xl p-4 sm:mt-14 sm:grid-cols-3 sm:divide-x sm:divide-ink/10 sm:p-5">
                    <div className="flex items-center gap-3 sm:px-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-100/90 text-[#0369a1]">
                            <Clock className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-ink">Jam Operasional</p>
                            <p className="truncate text-xs text-muted">
                                {primaryHours
                                    ? `${primaryHours.days}, ${primaryHours.hours}`
                                    : 'Buka setiap hari'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 border-t border-ink/8 pt-3 sm:border-t-0 sm:px-4 sm:pt-0">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-100/90 text-amber-800">
                            <Truck className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-ink">Layanan Antar-Jemput</p>
                            <p className="truncate text-xs text-muted">
                                Tersedia sesuai radius &amp; jadwal rute
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 border-t border-ink/8 pt-3 sm:border-t-0 sm:px-4 sm:pt-0">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100/90 text-emerald-800">
                            <MapPin className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-ink">Jaringan Outlet</p>
                            <p className="truncate text-xs text-muted">
                                {profile.branches.join(', ')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </FullScreenSection>
    );
}

export default HeroSection;
