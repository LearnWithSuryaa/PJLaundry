import { ArrowUp, Clock, MapPin, MessageCircle } from 'lucide-react';

const footerLinks = [
    { id: 'layanan', label: 'Daftar layanan' },
    { id: 'kalkulator', label: 'Kalkulator harga' },
    { id: 'aturan-cuci', label: 'Panduan perawatan' },
    { id: 'alur', label: 'Proses layanan' },
    { id: 'faq', label: 'Pertanyaan umum' },
    { id: 'outlet', label: 'Daftar outlet' },
];

function ContactFooter({ profile }) {
    return (
        <footer id="kontak" className="fresh-deep-mesh relative text-white">
            <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-10">
                {/* Top CTA Glass Banner */}
                <div className="glass-dark-panel mb-12 flex flex-col justify-between gap-6 rounded-3xl p-6 sm:p-8 md:flex-row md:items-center">
                    <div className="max-w-xl">
                        <a
                            className="inline-flex items-center gap-3 text-base font-semibold text-white no-underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
                            href="#beranda"
                            aria-label="PJ Laundry, kembali ke beranda"
                        >
                            <img
                                className="h-11 w-11 rounded-full bg-white/90 p-1 object-contain"
                                src={profile.logo_url}
                                alt=""
                                width="44"
                                height="44"
                            />
                            <span className="tracking-wide">
                                PJ <strong className="font-bold text-sky-200">LAUNDRY</strong>
                            </span>
                        </a>
                        {profile.tagline && (
                            <p className="mt-3 font-display text-xl font-semibold text-white">
                                {profile.tagline}
                            </p>
                        )}
                        <p className="mt-2 text-sm leading-relaxed text-sky-100/85">
                            Layanan laundry praktis untuk kebutuhan harian Anda, tersedia di Bojonegoro Kota, Balen, dan Kapas.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
                        <a
                            href="/pesan"
                            className="btn-fresh-primary inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sky-300"
                        >
                            Pesan Online
                        </a>
                        <a
                            href={profile.whatsapp_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/12 px-5 py-3 text-sm font-bold text-white no-underline transition hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sky-300"
                        >
                            <MessageCircle className="h-4 w-4" aria-hidden="true" />
                            <span>WhatsApp PJ Laundry</span>
                        </a>
                    </div>
                </div>

                {/* Details Grid */}
                <div className="grid gap-8 border-b border-white/15 pb-10 md:grid-cols-[1.15fr_1fr_0.85fr]">
                    <section aria-labelledby="footer-outlet">
                        <h2
                            id="footer-outlet"
                            className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider uppercase text-sky-200"
                        >
                            <MapPin className="h-4 w-4" aria-hidden="true" />
                            <span>Alamat outlet utama</span>
                        </h2>
                        <address className="max-w-xs text-sm not-italic leading-relaxed text-sky-100/85">
                            {profile.address}
                        </address>
                        <a
                            className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-sky-200 underline decoration-sky-300/60 underline-offset-4 transition hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                            href={profile.maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Buka petunjuk lokasi
                        </a>
                    </section>

                    <section aria-labelledby="footer-hours">
                        <h2
                            id="footer-hours"
                            className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider uppercase text-sky-200"
                        >
                            <Clock className="h-4 w-4" aria-hidden="true" />
                            <span>Jam operasional</span>
                        </h2>
                        <ul className="grid gap-2 text-sm">
                            {profile.hours.map((schedule) => (
                                <li
                                    key={schedule.days}
                                    className="flex justify-between gap-4 text-sky-100/85"
                                >
                                    <span>{schedule.days}</span>
                                    <span className="font-semibold text-white whitespace-nowrap">
                                        {schedule.hours}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        {profile.hours_notice && (
                            <p className="mt-3 text-xs leading-relaxed text-sky-100/75">
                                {profile.hours_notice}
                            </p>
                        )}
                    </section>

                    <nav aria-label="Menu informasi layanan">
                        <h2 className="mb-3 text-sm font-bold tracking-wider uppercase text-sky-200">
                            Navigasi cepat
                        </h2>
                        <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
                            {footerLinks.map((item) => (
                                <li key={item.id}>
                                    <a
                                        href={`#${item.id}`}
                                        className="flex min-h-11 items-center text-sm font-medium text-sky-100/85 no-underline transition hover:text-white hover:underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                                    >
                                        {item.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>

                {/* Bottom Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-xs text-sky-100/75 sm:text-sm">
                    <div className="flex flex-wrap items-center gap-4">
                        <span>&copy; {new Date().getFullYear()} Putra Jaya Laundry (PJ Laundry)</span>
                        <a
                            href="/admin/login"
                            className="text-sky-200/80 underline decoration-sky-300/40 underline-offset-4 transition hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                        >
                            Portal Admin
                        </a>
                    </div>
                    <a
                        href="#beranda"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-2 font-semibold text-white no-underline transition hover:bg-white/18 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                    >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Kembali ke atas</span>
                    </a>
                </div>
            </div>
        </footer>
    );
}

export default ContactFooter;
