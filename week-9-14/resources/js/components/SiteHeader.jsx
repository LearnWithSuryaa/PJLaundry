import { useEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

const navigationItems = [
    { id: 'layanan', label: 'Layanan' },
    { id: 'kalkulator', label: 'Kalkulator' },
    { id: 'aturan-cuci', label: 'Aturan Cuci' },
    { id: 'alur', label: 'Alur' },
    { id: 'faq', label: 'FAQ' },
    { id: 'outlet', label: 'Outlet' },
];

function SiteHeader({ profile }) {
    const [activeSection, setActiveSection] = useState('');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    const lastScrollYRef = useRef(0);

    useEffect(() => {
        function handleScroll() {
            const currentY = window.scrollY;
            const delta = currentY - lastScrollYRef.current;

            setIsScrolled(currentY > 18);

            if (currentY < 72 || isMobileMenuOpen) {
                setIsHidden(false);
            } else if (delta > 8) {
                setIsHidden(true);
            } else if (delta < -6) {
                setIsHidden(false);
            }

            lastScrollYRef.current = currentY;
        }

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => window.removeEventListener('scroll', handleScroll);
    }, [isMobileMenuOpen]);

    useEffect(() => {
        const sections = ['beranda', ...navigationItems.map((item) => item.id)]
            .map((sectionId) => document.getElementById(sectionId))
            .filter(Boolean);

        if (!('IntersectionObserver' in window)) {
            return undefined;
        }

        const observer = new IntersectionObserver(
            () => {
                const focusLine = window.innerHeight * 0.4;
                const currentSection = sections.find((section) => {
                    const bounds = section.getBoundingClientRect();

                    return bounds.top <= focusLine && bounds.bottom > focusLine;
                });

                setActiveSection(
                    currentSection?.id === 'beranda'
                        ? ''
                        : (currentSection?.id ?? ''),
                );
            },
            {
                rootMargin: '-35% 0px -55% 0px',
                threshold: 0,
            },
        );

        sections.forEach((section) => observer.observe(section));

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === 'Escape' && isMobileMenuOpen) {
                setIsMobileMenuOpen(false);
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isMobileMenuOpen]);

    useEffect(() => {
        document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';

        return () => {
            document.body.style.overflow = '';
        };
    }, [isMobileMenuOpen]);

    useEffect(() => {
        function handleResize() {
            if (window.innerWidth >= 1024) {
                setIsMobileMenuOpen(false);
            }
        }

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    function handleNavClick() {
        setIsMobileMenuOpen(false);
    }

    return (
        <>
            <a
                className="sr-only z-60 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
                href="#konten"
            >
                Lewati ke konten
            </a>

            <header
                className={`sticky top-0 z-50 px-3 pt-3 transition-all duration-300 ease-out sm:px-6 lg:px-8 ${
                    isHidden && !isMobileMenuOpen
                        ? 'pointer-events-none -translate-y-full opacity-0'
                        : 'translate-y-0 opacity-100'
                }`}
            >
                <div
                    className={`glass-nav mx-auto flex h-16 max-w-7xl items-center justify-between rounded-2xl px-3.5 transition-all duration-300 sm:h-17 sm:rounded-full sm:px-5 ${isScrolled ? 'glass-nav--scrolled' : ''
                        }`}
                >
                    {/* Identitas Brand */}
                    <a
                        className="flex min-h-11 min-w-max items-center gap-2.5 rounded-full pr-2 text-sm font-semibold text-ink no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                        href="#beranda"
                        aria-label="PJ Laundry, beranda"
                        onClick={handleNavClick}
                    >
                        <img
                            className="h-9 w-9 object-contain sm:h-10 sm:w-10"
                            src={profile.logo_url}
                            alt="Logo PJ Laundry"
                            width="40"
                            height="40"
                        />
                        <span className="text-sm tracking-wide text-ink">
                            PJ <strong className="font-bold text-[#0369a1]">LAUNDRY</strong>
                        </span>
                    </a>

                    {/* Navigasi Desktop */}
                    <nav
                        className="hidden items-center gap-1 lg:flex"
                        aria-label="Navigasi utama"
                    >
                        {navigationItems.map((item) => {
                            const isActive = activeSection === item.id;

                            return (
                                <a
                                    key={item.id}
                                    className={`inline-flex min-h-10 items-center rounded-full px-3.5 py-2 text-sm font-semibold no-underline transition-all duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${isActive
                                        ? 'bg-sky-100/95 text-[#0369a1] shadow-[inset_0_0_0_1px_rgba(2,132,199,0.22)]'
                                        : 'text-ink/80 hover:bg-white/75 hover:text-ink'
                                        }`}
                                    href={`#${item.id}`}
                                    aria-current={isActive ? 'location' : undefined}
                                >
                                    {item.label}
                                </a>
                            );
                        })}
                    </nav>

                    {/* Tombol Aksi & Toggle Mobile */}
                    <div className="flex items-center gap-2">
                        <a
                            className="hidden min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-ink/85 no-underline transition hover:bg-white/70 hover:text-[#0369a1] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] lg:inline-flex"
                            href="/login"
                        >
                            Masuk
                        </a>
                        <a
                            className="btn-fresh-primary hidden min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] lg:inline-flex"
                            href="/pesan"
                        >
                            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                            <span>Pesan Online</span>
                        </a>

                        <button
                            type="button"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-ink/15 bg-white/80 text-ink transition hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] active:scale-95 lg:hidden"
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="mobile-navigation"
                            aria-label={
                                isMobileMenuOpen
                                    ? 'Tutup menu navigasi'
                                    : 'Buka menu navigasi'
                            }
                        >
                            {isMobileMenuOpen ? (
                                <X className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
                            ) : (
                                <Menu className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Drawer Menu Mobile bergaya Glass */}
                {isMobileMenuOpen && (
                    <div
                        id="mobile-navigation"
                        className="glass-panel mx-auto mt-2.5 max-h-[calc(100dvh-6rem)] max-w-7xl overflow-y-auto rounded-2xl p-4 lg:hidden"
                    >
                        <nav
                            className="flex flex-col gap-1"
                            aria-label="Navigasi seluler"
                        >
                            {navigationItems.map((item) => {
                                const isActive = activeSection === item.id;

                                return (
                                    <a
                                        key={item.id}
                                        className={`flex min-h-12 items-center justify-between rounded-xl px-4 py-3 text-base font-semibold no-underline transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${isActive
                                            ? 'bg-sky-100/90 text-[#0369a1]'
                                            : 'text-ink hover:bg-white/75'
                                            }`}
                                        href={`#${item.id}`}
                                        aria-current={isActive ? 'location' : undefined}
                                        onClick={handleNavClick}
                                    >
                                        <span>{item.label}</span>
                                        {isActive && (
                                            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-bold text-[#0369a1]">
                                                Aktif
                                            </span>
                                        )}
                                    </a>
                                );
                            })}
                        </nav>

                        <div className="mt-4 flex flex-col gap-2 border-t border-ink/10 pt-4">
                            <a
                                className="btn-fresh-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                                href="/pesan"
                                onClick={handleNavClick}
                            >
                                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                                <span>Pesan Online</span>
                            </a>
                            <a
                                className="btn-fresh-secondary flex min-h-12 w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                                href="/login"
                                onClick={handleNavClick}
                            >
                                Masuk ke akun
                            </a>

                            {profile.hours?.length > 0 && (
                                <div className="mt-2 rounded-xl bg-sky-50/75 px-3.5 py-3 text-center text-xs leading-relaxed text-muted">
                                    <p className="mb-1 font-bold text-ink">Jam operasional</p>
                                    {profile.hours.map((schedule) => (
                                        <p key={schedule.days} className="m-0">
                                            {schedule.days}: {schedule.hours}
                                        </p>
                                    ))}
                                    {profile.hours_notice && (
                                        <p className="mx-auto mt-1.5 max-w-xs text-muted">
                                            {profile.hours_notice}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-[#0d2233]/25 backdrop-blur-xs lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-hidden="true"
                />
            )}
        </>
    );
}

export default SiteHeader;
