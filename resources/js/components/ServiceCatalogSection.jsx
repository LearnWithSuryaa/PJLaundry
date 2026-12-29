import { lazy, Suspense, useRef, useState } from 'react';
import {
    BedDouble,
    Check,
    Clock,
    Droplets,
    Footprints,
    Layers,
    Shirt,
    Timer,
    Truck,
    WashingMachine,
} from 'lucide-react';
import { formatPrice } from '../lib/money.js';
import FullScreenSection from './FullScreenSection.jsx';
import SoapBubbles from './SoapBubbles.jsx';

const ServiceDetailDialog = lazy(() => import('./ServiceDetailDialog.jsx'));

const SERVICE_ICONS = {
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

function ServiceCard({
    service,
    index = 0,
    selected,
    pickupSelected,
    hasSelectedServices,
    onSelect,
    onTogglePickup,
    onShowDetails,
    whatsappUrl,
}) {
    const inquiryUrl = new URL(whatsappUrl);
    inquiryUrl.searchParams.set('text', `Halo PJ Laundry, saya ingin bertanya tentang ${service.name}.`);

    const ServiceIcon = SERVICE_ICONS[service.id] ?? WashingMachine;
    const isExpress = service.id === 'express';

    return (
        <article
            style={{ '--stagger-i': index }}
            className={`glass-card glass-sheen stagger-item flex h-full flex-col rounded-2xl p-6 hover:-translate-y-1 ${
                selected ? 'glass-card--selected' : ''
            }`}
        >
            <div className="mb-4 flex items-start justify-between gap-3">
                <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border ${
                        selected
                            ? 'border-sky-300 bg-sky-100 text-[#0369a1]'
                            : isExpress
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : 'border-sky-200/80 bg-sky-50/90 text-[#0369a1]'
                    }`}
                    aria-hidden="true"
                >
                    <ServiceIcon className="h-5 w-5" strokeWidth={1.9} />
                </span>

                {service.estimate && (
                    <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold ${
                            isExpress
                                ? 'border-amber-200 bg-amber-50/95 text-amber-900'
                                : 'border-sky-200/90 bg-white/85 text-[#0369a1]'
                        }`}
                    >
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{service.estimate}</span>
                    </span>
                )}
            </div>

            <div className="flex items-start justify-between gap-2">
                <h4 className="font-display text-xl font-semibold leading-snug text-ink">
                    {service.url ? (
                        <a
                            href={service.url}
                            className="no-underline transition-colors hover:text-[#0369a1] hover:underline underline-offset-4"
                        >
                            {service.name}
                        </a>
                    ) : (
                        service.name
                    )}
                </h4>
                <span
                    className={`morph-icon inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        selected
                            ? 'scale-100 rotate-0 bg-[#0284c7] text-white opacity-100'
                            : 'scale-75 -rotate-90 bg-transparent text-transparent opacity-0'
                    }`}
                    aria-hidden={!selected}
                >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                </span>
            </div>

            <p className="mt-2 mb-5 text-sm leading-relaxed text-muted">{service.details}</p>

            <p className="mb-5 font-display text-2xl font-semibold text-ink tabular-nums">
                {formatPrice(service.price)}{' '}
                <span className="font-sans text-xs font-semibold text-muted">/ {service.unit}</span>
            </p>

            <div className="mt-auto flex flex-wrap gap-2 border-t border-ink/10 pt-4">
                {service.id === 'pickup' ? (
                    <button
                        className={`min-h-11 flex-1 rounded-xl px-4 py-2 text-sm font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] disabled:cursor-not-allowed disabled:opacity-55 ${
                            pickupSelected
                                ? 'bg-ink text-white hover:bg-ink/90'
                                : 'btn-fresh-primary'
                        }`}
                        type="button"
                        aria-pressed={pickupSelected}
                        disabled={!hasSelectedServices}
                        onClick={onTogglePickup}
                    >
                        {!hasSelectedServices
                            ? 'Pilih layanan dulu'
                            : pickupSelected
                              ? 'Antar-Jemput Dipilih'
                              : 'Tambah Antar-Jemput'}
                    </button>
                ) : service.calculatable ? (
                    <button
                        className={`min-h-11 flex-1 rounded-xl px-4 py-2 text-sm font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                            selected
                                ? 'bg-ink text-white hover:bg-ink/90'
                                : 'btn-fresh-primary'
                        }`}
                        type="button"
                        aria-pressed={selected}
                        onClick={onSelect}
                    >
                        {selected ? 'Hapus dari estimasi' : 'Pilih layanan'}
                    </button>
                ) : (
                    <a
                        className="btn-fresh-primary inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 py-2 text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                        href={inquiryUrl.toString()}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Tanya layanan
                    </a>
                )}

                <button
                    className="btn-fresh-secondary min-h-11 rounded-xl px-4 py-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                    type="button"
                    onClick={onShowDetails}
                >
                    Detail
                </button>
            </div>
        </article>
    );
}

function ServiceCatalogSection({
    profile,
    selectedServiceIds,
    hasSelectedServices,
    pickupSelected,
    onSelectService,
    onTogglePickup,
}) {
    const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
    const [detail, setDetail] = useState(null);
    const tabRefs = useRef([]);
    const activeGroup = profile.services[activeCategoryIndex] ?? profile.services[0];
    const pickupCard = { ...profile.pickup_service, calculatable: false };

    function handleTabKeyDown(event, currentIndex) {
        let nextIndex = currentIndex;

        if (event.key === 'ArrowRight') {
            nextIndex = (currentIndex + 1) % profile.services.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (currentIndex - 1 + profile.services.length) % profile.services.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = profile.services.length - 1;
        } else {
            return;
        }

        event.preventDefault();
        setActiveCategoryIndex(nextIndex);
        tabRefs.current[nextIndex]?.focus();
    }

    function showDetails(service, category) {
        setDetail({ service, category });
    }

    return (
        <FullScreenSection
            id="layanan"
            className="fresh-section-tint relative border-t border-ink/8 py-16 sm:py-22"
        >
            <SoapBubbles variant="subtle" />

            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
                <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div className="max-w-2xl">
                        <p className="section-kicker text-[#0369a1]">Pilih sesuai kebutuhan</p>
                        <h2 className="section-title text-ink">Layanan dan harga</h2>
                        <p className="section-description">
                            Bandingkan harga dan waktu pengerjaan, lalu buka detail layanan untuk melihat rincian lengkapnya.
                        </p>
                    </div>

                    <div
                        className="glass-badge inline-flex w-fit flex-wrap gap-1.5 rounded-2xl p-1.5"
                        role="tablist"
                        aria-label="Kategori layanan"
                    >
                        {profile.services.map((group, index) => (
                            <button
                                key={group.category}
                                ref={(element) => {
                                    tabRefs.current[index] = element;
                                }}
                                id={`service-tab-${index}`}
                                type="button"
                                role="tab"
                                aria-selected={activeCategoryIndex === index}
                                aria-controls="service-panel"
                                tabIndex={activeCategoryIndex === index ? 0 : -1}
                                onClick={() => setActiveCategoryIndex(index)}
                                onKeyDown={(event) => handleTabKeyDown(event, index)}
                                className={`min-h-11 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                                    activeCategoryIndex === index
                                        ? 'btn-fresh-primary'
                                        : 'text-ink/80 hover:bg-white/80 hover:text-ink'
                                }`}
                            >
                                {group.category.replace('Layanan ', '')}
                            </button>
                        ))}
                    </div>
                </div>

                <div
                    id="service-panel"
                    role="tabpanel"
                    aria-labelledby={`service-tab-${activeCategoryIndex}`}
                    tabIndex={0}
                    className="focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#0284c7]"
                >
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-display text-2xl font-semibold text-ink">
                            {activeGroup.category}
                        </h3>
                        <div className="flex items-center gap-2.5">
                            {selectedServiceIds.length > 0 && (
                                <a
                                    href="#kalkulator"
                                    className="tactile-press inline-flex min-h-9 items-center gap-1.5 rounded-full border border-sky-300/80 bg-sky-100/90 px-3.5 py-1 text-xs font-bold text-[#0369a1] no-underline transition hover:bg-sky-200/80"
                                >
                                    <span>{selectedServiceIds.length} dipilih · Lihat Estimasi</span>
                                </a>
                            )}
                            <span className="rounded-full bg-white/75 px-3 py-1 text-xs font-bold text-muted">
                                {activeGroup.services.length + (activeCategoryIndex === 0 ? 1 : 0)} layanan
                            </span>
                        </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {activeGroup.services.map((service, index) => (
                            <ServiceCard
                                key={service.id}
                                index={index}
                                service={service}
                                selected={selectedServiceIds.includes(service.id)}
                                hasSelectedServices={hasSelectedServices}
                                onSelect={() => onSelectService(service)}
                                onShowDetails={() => showDetails(service, activeGroup.category)}
                                whatsappUrl={profile.whatsapp_url}
                            />
                        ))}
                        {activeCategoryIndex === 0 && (
                            <ServiceCard
                                index={activeGroup.services.length}
                                service={pickupCard}
                                selected={pickupSelected}
                                pickupSelected={pickupSelected}
                                hasSelectedServices={hasSelectedServices}
                                onTogglePickup={onTogglePickup}
                                onShowDetails={() => showDetails(pickupCard, 'Layanan tambahan')}
                                whatsappUrl={profile.whatsapp_url}
                            />
                        )}
                    </div>
                </div>
            </div>

            {detail && (
                <Suspense
                    fallback={
                        <p
                            className="glass-nav fixed right-4 bottom-4 z-50 rounded-full px-4 py-2 text-xs font-bold text-ink"
                            role="status"
                        >
                            Memuat detail layanan...
                        </p>
                    }
                >
                    <ServiceDetailDialog
                        service={detail.service}
                        category={detail.category}
                        profile={profile}
                        selected={selectedServiceIds.includes(detail.service.id)}
                        pickupSelected={pickupSelected}
                        hasSelectedServices={hasSelectedServices}
                        onClose={() => setDetail(null)}
                        onSelectService={(service) => {
                            onSelectService(service);
                            setDetail(null);
                        }}
                        onTogglePickup={() => {
                            onTogglePickup();
                            setDetail(null);
                        }}
                    />
                </Suspense>
            )}
        </FullScreenSection>
    );
}

export default ServiceCatalogSection;
