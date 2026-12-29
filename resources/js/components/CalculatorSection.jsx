import { useId } from 'react';
import {
    BedDouble,
    Check,
    Droplets,
    Footprints,
    Layers,
    MessageCircle,
    Minus,
    Plus,
    Shirt,
    Timer,
    Trash2,
    Truck,
    WashingMachine,
} from 'lucide-react';
import { formatPrice } from '../lib/money.js';
import FullScreenSection from './FullScreenSection.jsx';
import RollingPrice from './RollingPrice.jsx';
import SoapBubbles from './SoapBubbles.jsx';

const SERVICE_ICONS = {
    regular: WashingMachine,
    express: Timer,
    premium: Droplets,
    shirt: Shirt,
    dress: Shirt,
    blazer: Shirt,
    bedding: BedDouble,
    'small-carpet': Layers,
    'large-carpet': Layers,
    'regular-shoes': Footprints,
    'premium-shoes': Footprints,
};

function ServiceCard({ service, isSelected, onSelect }) {
    const Icon = SERVICE_ICONS[service.id] ?? WashingMachine;

    return (
        <button
            type="button"
            onClick={() => onSelect(service.id)}
            aria-pressed={isSelected}
            className={`tactile-press group relative flex min-h-24 flex-col gap-1.5 rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${
                isSelected
                    ? 'animate-tactile-pop border-sky-300 bg-white text-ink shadow-[0_12px_28px_-10px_rgba(56,189,248,0.55),0_0_0_2px_rgba(125,211,252,0.5)]'
                    : 'border-white/20 bg-white/10 text-white hover:border-white/40 hover:bg-white/16'
            }`}
        >
            <div className="flex w-full items-center justify-between gap-2">
                <Icon
                    className={`h-5 w-5 ${isSelected ? 'text-[#0369a1]' : 'text-sky-200'}`}
                    strokeWidth={1.9}
                    aria-hidden="true"
                />
                {isSelected && (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#0284c7] text-white">
                        <Check className="h-3 w-3" strokeWidth={2.8} aria-hidden="true" />
                    </span>
                )}
            </div>
            <span className="text-xs font-bold leading-snug">{service.name}</span>
            <span
                className={`text-xs font-semibold tabular-nums ${
                    isSelected ? 'text-muted' : 'text-sky-100/80'
                }`}
            >
                {formatPrice(service.price)} / {service.unit}
            </span>
        </button>
    );
}

function QuantityStepper({ id, label, unit, value, min, step, onChange }) {
    const numVal = Number(value) || 0;

    function decrement() {
        const next = Math.max(min, Math.round((numVal - step) * 100) / 100);
        onChange(String(next));
    }

    function increment() {
        const next = Math.round((numVal + step) * 100) / 100;
        onChange(String(next));
    }

    return (
        <div className="grid min-w-0 gap-1">
            <label htmlFor={id} className="min-w-0 text-xs font-semibold text-sky-100/90">
                {label} <span className="text-sky-200/75">({unit})</span>
            </label>
            <div className="flex min-w-0 items-center overflow-hidden rounded-xl border border-white/25 bg-white/95 text-ink shadow-xs focus-within:ring-2 focus-within:ring-sky-300">
                <button
                    type="button"
                    onClick={decrement}
                    aria-label={`Kurangi ${label}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border-r border-ink/10 text-ink transition hover:bg-sky-50 hover:text-[#0369a1] focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[#0284c7] active:scale-95"
                >
                    <Minus className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                </button>
                <input
                    id={id}
                    type="number"
                    inputMode="decimal"
                    min={min}
                    step={step}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-11 min-w-0 flex-1 bg-transparent text-center text-base font-bold text-ink tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                    type="button"
                    onClick={increment}
                    aria-label={`Tambah ${label}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border-l border-ink/10 text-ink transition hover:bg-sky-50 hover:text-[#0369a1] focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[#0284c7] active:scale-95"
                >
                    <Plus className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

function CalculatorSection({
    profile,
    items,
    selectedServiceIds,
    pickupSelected,
    estimate,
    orderUrl,
    canOrder,
    onServiceChange,
    onQuantityChange,
    onRemoveService,
    onPickupChange,
}) {
    const calculatorId = useId();
    const allCalculatable = profile.services.flatMap((g) =>
        g.services.filter((s) => s.calculatable),
    );

    if (allCalculatable.length === 0) {
        return (
            <FullScreenSection
                id="kalkulator"
                className="fresh-deep-mesh relative py-16 text-white sm:py-22"
            >
                <SoapBubbles variant="dark" />
                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
                    <div className="mb-8 max-w-xl">
                        <p className="section-kicker text-sky-200">Hitung sebelum order</p>
                        <h2 className="section-title text-white">Kalkulator estimasi biaya</h2>
                    </div>
                    <p
                        role="status"
                        className="glass-dark-panel rounded-2xl p-6 text-sm text-sky-100"
                    >
                        Belum ada layanan yang tersedia untuk dihitung. Silakan hubungi PJ Laundry untuk informasi harga.
                    </p>
                </div>
            </FullScreenSection>
        );
    }

    return (
        <FullScreenSection
            id="kalkulator"
            className="fresh-deep-mesh relative py-16 text-white sm:py-24"
        >
            <SoapBubbles variant="dark" />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
                <div className="mb-10 max-w-2xl">
                    <p className="section-kicker text-sky-200">Hitung sebelum order</p>
                    <h2 className="section-title text-white">Kalkulator estimasi biaya</h2>
                    <p className="section-description section-description--inverse mt-3">
                        Pilih layanan yang dibutuhkan, sesuaikan jumlahnya, dan lihat perkiraan total biaya secara langsung.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
                    {/* Panel Kiri Terpadu: 1 Glass Control Deck */}
                    <div className="glass-dark-panel divide-y divide-white/12 overflow-hidden rounded-3xl">
                        {/* Bagian 1: Pilih Layanan */}
                        <fieldset className="p-5 sm:p-6">
                            <legend className="mb-1 text-sm font-bold text-white">
                                1. Pilih layanan
                            </legend>
                            <p className="mb-4 text-xs text-sky-100/80 sm:text-sm">
                                Klik satu atau beberapa layanan di bawah ini.
                            </p>
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                {allCalculatable.map((service) => (
                                    <ServiceCard
                                        key={service.id}
                                        service={service}
                                        isSelected={selectedServiceIds.includes(service.id)}
                                        onSelect={onServiceChange}
                                    />
                                ))}
                            </div>
                        </fieldset>

                        {/* Bagian 2: Atur Jumlah */}
                        <section
                            aria-labelledby={`${calculatorId}-items-title`}
                            className="p-5 sm:p-6"
                        >
                            <h3
                                id={`${calculatorId}-items-title`}
                                className="mb-3.5 text-sm font-bold text-white"
                            >
                                2. Atur jumlah tiap layanan
                            </h3>
                            {items.length === 0 ? (
                                <p
                                    role="status"
                                    className="rounded-2xl border border-dashed border-white/20 bg-white/5 px-4 py-5 text-center text-sm text-sky-100/75"
                                >
                                    Belum ada layanan dipilih. Klik kartu layanan di atas untuk mulai menghitung.
                                </p>
                            ) : (
                                <ul className="grid gap-3">
                                    {items.map(({ service, quantity, quantityConfig }) => (
                                        <li
                                            key={service.id}
                                            className="grid gap-3.5 rounded-2xl border border-white/15 bg-white/8 p-4 sm:grid-cols-[minmax(0,1fr)_12.5rem_auto] sm:items-center"
                                        >
                                            <div className="min-w-0">
                                                <h4 className="font-bold text-white">
                                                    {service.name}
                                                </h4>
                                                <p className="mt-0.5 text-xs text-sky-100/80">
                                                    {formatPrice(service.price)} / {service.unit}
                                                    {service.estimate
                                                        ? ` · ${service.estimate}`
                                                        : ''}
                                                </p>
                                            </div>
                                            <QuantityStepper
                                                id={`${calculatorId}-${service.id}-qty`}
                                                label={quantityConfig.label}
                                                unit={quantityConfig.unit}
                                                value={quantity}
                                                min={quantityConfig.min}
                                                step={quantityConfig.step}
                                                onChange={(nextQuantity) =>
                                                    onQuantityChange(service.id, nextQuantity)
                                                }
                                            />
                                            <button
                                                type="button"
                                                onClick={() => onRemoveService(service.id)}
                                                aria-label={`Hapus ${service.name} dari pesanan`}
                                                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/8 px-3 py-2 text-xs font-bold text-white transition hover:border-rose-300/60 hover:bg-rose-500/25 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-300 sm:justify-self-end"
                                            >
                                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                                <span className="sm:sr-only">Hapus</span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        {/* Bagian 3: Opsi Antar-Jemput */}
                        <label
                            className={`flex flex-col gap-2.5 p-5 transition has-focus-visible:outline-3 has-focus-visible:outline-offset-[-3px] has-focus-visible:outline-sky-300 sm:p-6 ${
                                items.length > 0
                                    ? 'cursor-pointer hover:bg-white/6'
                                    : 'cursor-not-allowed opacity-65'
                            }`}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3">
                                    <span
                                        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-400/20 text-sky-200"
                                        aria-hidden="true"
                                    >
                                        <Truck className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            3. {profile.pickup_service.name}
                                        </p>
                                        <p className="mt-0.5 text-xs text-sky-100/85">
                                            Zona 3-5 km: Rp5.000 per perjalanan, estimasi{' '}
                                            {formatPrice(profile.pickup_service.price * 2)} pulang-pergi.
                                        </p>
                                    </div>
                                </div>

                                <div
                                    aria-hidden="true"
                                    className={`relative mt-1 h-7 w-12 shrink-0 rounded-full border transition-colors duration-200 ${
                                        pickupSelected
                                            ? 'border-sky-300 bg-sky-400'
                                            : 'border-white/30 bg-white/15'
                                    }`}
                                >
                                    <span
                                        className={`absolute top-0.5 h-5.5 w-5.5 rounded-full bg-white shadow transition-transform duration-200 ${
                                            pickupSelected ? 'translate-x-5.5' : 'translate-x-0.5'
                                        }`}
                                    />
                                </div>
                            </div>
                            <input
                                type="checkbox"
                                className="sr-only"
                                checked={pickupSelected}
                                disabled={items.length === 0}
                                onChange={(e) => onPickupChange(e.target.checked)}
                            />
                            <p className="text-xs leading-relaxed text-sky-100/75">
                                {profile.pickup_service.details}
                            </p>
                        </label>
                    </div>

                    {/* Panel Kanan: Kartu Struk Estimasi */}
                    <div
                        className="glass-panel sticky top-24 overflow-hidden rounded-3xl text-ink"
                        aria-live="polite"
                        aria-label="Ringkasan estimasi biaya"
                    >
                        <div className="border-b border-ink/10 bg-sky-50/85 px-6 py-5">
                            <p className="text-xs font-bold tracking-wider uppercase text-[#0369a1]">
                                Ringkasan estimasi
                            </p>
                            <h3 className="mt-1 font-display text-xl font-semibold text-ink">
                                {items.length > 0
                                    ? `${items.length} layanan dipilih`
                                    : 'Belum ada layanan'}
                            </h3>
                        </div>

                        <div className="px-6 py-5">
                            {estimate.items.length > 0 && (
                                <ul className="mb-4 grid gap-3 text-sm">
                                    {estimate.items.map((item) => (
                                        <li
                                            key={item.service.id}
                                            className="flex items-start justify-between gap-3"
                                        >
                                            <div>
                                                <p className="font-semibold text-ink">
                                                    {item.service.name}
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted">
                                                    {item.quantity} {item.quantityConfig.unit} ×{' '}
                                                    {formatPrice(item.service.price)} /{' '}
                                                    {item.service.unit}
                                                </p>
                                            </div>
                                            <strong className="shrink-0 tabular-nums text-ink">
                                                {formatPrice(item.serviceTotal)}
                                            </strong>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <div className="grid gap-2 border-t border-ink/10 pt-4 text-sm">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-muted">Biaya layanan</span>
                                    <strong className="tabular-nums text-ink">
                                        {formatPrice(estimate.serviceTotal)}
                                    </strong>
                                </div>

                                {pickupSelected && (
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-muted">
                                            Antar-Jemput, 2 perjalanan
                                        </span>
                                        <strong className="tabular-nums text-ink">
                                            +{formatPrice(estimate.pickupTotal)}
                                        </strong>
                                    </div>
                                )}
                            </div>

                            <div className="mt-5 rounded-2xl border border-sky-200/80 bg-sky-50/85 p-4">
                                <div className="flex items-end justify-between gap-3">
                                    <span className="text-sm font-bold text-muted">
                                        Total estimasi
                                    </span>
                                    <strong className="font-display text-3xl font-semibold text-[#0369a1]">
                                        <RollingPrice value={estimate.total} />
                                    </strong>
                                </div>
                                {pickupSelected && (
                                    <p className="mt-2 text-xs leading-relaxed text-muted">
                                        Ongkir estimasi zona 3-5 km. Konfirmasi alamat dan jadwal rute via WhatsApp. Gratis 0-3 km (min. 5 kg) untuk rute gabungan terjadwal.
                                    </p>
                                )}
                            </div>

                            {canOrder ? (
                                <div className="mt-5 flex flex-col gap-2.5">
                                    <a
                                        className="btn-fresh-primary tactile-press flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-center text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0284c7]"
                                        href={orderUrl.toString()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                                        <span>Kirim Estimasi ke WhatsApp</span>
                                    </a>
                                    <a
                                        className="btn-fresh-secondary tactile-press flex min-h-11 w-full items-center justify-center rounded-xl px-4 py-2 text-center text-xs font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                                        href="/pesan"
                                    >
                                        Atau Pesan Langsung Online
                                    </a>
                                </div>
                            ) : (
                                <p
                                    role="status"
                                    className="mt-5 rounded-xl bg-ink/5 px-3.5 py-3 text-center text-xs font-medium text-muted"
                                >
                                    {items.length === 0
                                        ? 'Pilih layanan di sebelah kiri untuk melihat rincian estimasi.'
                                        : 'Periksa jumlah setiap layanan agar memenuhi batas minimal.'}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </FullScreenSection>
    );
}

export default CalculatorSection;
