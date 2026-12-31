import { useEffect, useRef } from 'react';
import {
    BedDouble,
    CheckCircle2,
    Clock,
    Droplets,
    Footprints,
    Layers,
    Shirt,
    Timer,
    Truck,
    WashingMachine,
    X,
} from 'lucide-react';
import { formatPrice } from '../lib/money.js';

const serviceIcons = {
    regular: WashingMachine,
    express: Timer,
    premium: Droplets,
    pickup: Truck,
    shirt: Shirt,
    dress: Shirt,
    blazer: Shirt,
    bedding: BedDouble,
    'small-carpet': Layers,
    'large-carpet': Layers,
    'regular-shoes': Footprints,
    'premium-shoes': Footprints,
};

function ServiceDetailDialog({
    service,
    category,
    profile,
    selected,
    pickupSelected,
    hasSelectedServices,
    onClose,
    onSelectService,
    onTogglePickup,
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        if (service && !dialog.open) {
            dialog.showModal();
        } else if (!service && dialog.open) {
            dialog.close();
        }
    }, [service]);

    const ServiceIcon = service ? serviceIcons[service.id] ?? Shirt : Shirt;
    const features = service?.features ?? [];

    return (
        <dialog
            ref={dialogRef}
            className="service-detail-dialog glass-dialog"
            aria-labelledby="service-detail-title"
            aria-modal="true"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClose={onClose}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            {service && (
                <div className="p-6 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <span
                                className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-sky-200/90 bg-sky-50/90 text-[#0369a1]"
                                aria-hidden="true"
                            >
                                <ServiceIcon size={26} strokeWidth={1.8} />
                            </span>
                            <div>
                                <p className="mb-1 text-xs font-bold tracking-wider uppercase text-[#0369a1]">
                                    {category}
                                </p>
                                <h2
                                    id="service-detail-title"
                                    className="font-display text-2xl font-semibold text-ink sm:text-3xl"
                                >
                                    {service.name}
                                </h2>
                            </div>
                        </div>

                        <button
                            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-ink/15 bg-white/80 text-ink transition hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup detail layanan"
                        >
                            <X size={20} aria-hidden="true" />
                        </button>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-sky-200/70 bg-sky-50/70 px-4 py-3.5">
                            <p className="text-xs font-bold tracking-wider uppercase text-muted">
                                Harga
                            </p>
                            <p className="mt-1 font-display text-2xl font-semibold text-ink tabular-nums">
                                {formatPrice(service.price)}{' '}
                                <span className="font-sans text-xs font-semibold text-muted">
                                    / {service.unit}
                                </span>
                            </p>
                        </div>
                        <div className="rounded-2xl border border-amber-200/70 bg-amber-50/70 px-4 py-3.5">
                            <p className="text-xs font-bold tracking-wider uppercase text-muted">
                                Estimasi selesai
                            </p>
                            <p className="mt-1 flex items-center gap-2 font-display text-2xl font-semibold text-ink">
                                <Clock className="h-5 w-5 text-amber-700" aria-hidden="true" />
                                <span>{service.estimate}</span>
                            </p>
                        </div>
                    </div>

                    <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
                        {service.details}
                    </p>

                    {features.length > 0 && (
                        <div className="mt-6">
                            <h3 className="text-sm font-bold text-ink">Rincian layanan</h3>
                            <ul className="mt-3 grid gap-2.5">
                                {features.map((feature) => (
                                    <li
                                        key={feature}
                                        className="flex items-start gap-2.5 rounded-xl border border-ink/8 bg-white/75 px-3.5 py-2.5 text-sm leading-relaxed text-ink"
                                    >
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]"
                                            aria-hidden="true"
                                        />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-ink/10 pt-5">
                        <button
                            className="btn-fresh-secondary min-h-11 rounded-xl px-4 py-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                            type="button"
                            onClick={onClose}
                        >
                            Tutup
                        </button>

                        {service.id === 'pickup' ? (
                            <button
                                className="btn-fresh-primary min-h-11 rounded-xl px-5 py-2 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] disabled:cursor-not-allowed disabled:opacity-55"
                                type="button"
                                aria-pressed={pickupSelected}
                                disabled={!hasSelectedServices}
                                onClick={() => {
                                    onTogglePickup();
                                    onClose();
                                }}
                            >
                                {!hasSelectedServices
                                    ? 'Pilih layanan dulu'
                                    : pickupSelected
                                        ? 'Hapus Antar-Jemput'
                                        : 'Tambahkan Antar-Jemput'}
                            </button>
                        ) : service.calculatable ? (
                            <button
                                className={`min-h-11 rounded-xl px-5 py-2 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${selected ? 'bg-ink text-white hover:bg-ink/90' : 'btn-fresh-primary'
                                    }`}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                    onSelectService(service);
                                    onClose();
                                }}
                            >
                                {selected ? 'Hapus dari estimasi' : 'Tambahkan ke estimasi'}
                            </button>
                        ) : (
                            <a
                                className="btn-fresh-primary inline-flex min-h-11 items-center rounded-xl px-5 py-2 text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                                href={profile.whatsapp_url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Tanya via WhatsApp
                            </a>
                        )}
                    </div>
                </div>
            )}
        </dialog>
    );
}

export default ServiceDetailDialog;
