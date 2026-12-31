import { useCallback, useEffect, useRef, useState } from 'react';
import {
    AlertCircle,
    ArrowRight,
    BedDouble,
    Check,
    CheckCircle2,
    Clock,
    CreditCard,
    Droplets,
    ExternalLink,
    Eye,
    EyeOff,
    Footprints,
    History,
    KeyRound,
    Layers,
    Loader2,
    LocateFixed,
    LogOut,
    Mail,
    MapPin,
    Minus,
    PackageCheck,
    Pencil,
    Phone,
    Plus,
    RefreshCw,
    RotateCcw,
    Save,
    ShieldCheck,
    Shirt,
    ShoppingBag,
    Timer,
    Trash2,
    Truck,
    User,
    WashingMachine,
    X,
    XCircle,
} from 'lucide-react';
import { authHeaders, clearAuth } from '../lib/auth.js';
import { getCurrentLocationAddress } from '../lib/location.js';
import { formatPrice } from '../lib/money.js';
import RollingPrice from '../components/RollingPrice.jsx';
import SoapBubbles from '../components/SoapBubbles.jsx';

const STATUS_LABEL = {
    pending: 'Menunggu',
    confirmed: 'Dikonfirmasi',
    processing: 'Diproses',
    ready: 'Siap diambil',
    delivered: 'Selesai',
    cancelled: 'Dibatalkan',
};

const STATUS_BADGE_CLASS = {
    pending: 'border-amber-300/80 bg-amber-50/95 text-amber-900',
    confirmed: 'border-sky-300/80 bg-sky-50/95 text-[#0369a1]',
    processing: 'border-blue-300/80 bg-blue-50/95 text-blue-900',
    ready: 'border-emerald-300/80 bg-emerald-50/95 text-emerald-900',
    delivered: 'border-emerald-400/80 bg-emerald-100/95 text-emerald-950',
    cancelled: 'border-rose-300/80 bg-rose-50/95 text-rose-900',
};

const ORDER_STEPS = [
    { key: 'pending', label: 'Menunggu' },
    { key: 'confirmed', label: 'Dikonfirmasi' },
    { key: 'processing', label: 'Diproses' },
    { key: 'ready', label: 'Siap diambil' },
    { key: 'delivered', label: 'Selesai' },
];

const PAYMENT_PREFERENCES = {
    cash: 'Tunai',
    transfer: 'Transfer',
    qris: 'QRIS',
};

const DELIVERY_LABELS = {
    not_required: 'Ambil di outlet',
    pending: 'Menunggu jadwal',
    scheduled: 'Terjadwal',
    in_transit: 'Dalam pengantaran',
    delivered: 'Diterima',
};

const PICKUP_LABELS = {
    pending: 'Menunggu jadwal jemput',
    scheduled: 'Penjemputan terjadwal',
    collected: 'Sudah dijemput',
    received: 'Diterima outlet',
    cancelled: 'Dibatalkan',
};

const CATEGORY_FILTERS = [
    { key: 'all', label: 'Semua' },
    { key: 'kiloan', label: 'Kiloan' },
    { key: 'karpet-sepatu', label: 'Karpet & Sepatu' },
    { key: 'satuan', label: 'Satuan' },
];

const HISTORY_FILTERS = [
    { key: 'all', label: 'Semua' },
    { key: 'active', label: 'Sedang berjalan' },
    { key: 'delivered', label: 'Selesai' },
    { key: 'cancelled', label: 'Dibatalkan' },
];

const QUICK_NOTES = [
    'Pisahkan pakaian putih',
    'Deterjen ramah kulit',
    'Tanpa pewangi menyengat',
    'Setrika gantung',
];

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

function matchesCategoryFilter(categoryName, filterKey) {
    if (filterKey === 'all') return true;
    const normalized = String(categoryName || '').toLowerCase();
    if (filterKey === 'kiloan') return normalized.includes('kiloan');
    if (filterKey === 'karpet-sepatu') {
        return normalized.includes('karpet') || normalized.includes('sepatu');
    }
    if (filterKey === 'satuan') return normalized.includes('satuan');
    return true;
}

function LocationButton({ onLocated, savedAddress = '' }) {
    const [locating, setLocating] = useState(false);
    const [locError, setLocError] = useState('');

    async function handleLocate() {
        setLocating(true);
        setLocError('');
        try {
            const result = await getCurrentLocationAddress();
            onLocated(result.address);
        } catch (err) {
            setLocError(err.message || 'Gagal mengambil lokasi.');
        } finally {
            setLocating(false);
        }
    }

    return (
        <div className="mt-2">
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={handleLocate}
                    disabled={locating}
                    className="tactile-press inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-sky-300/80 bg-sky-50/90 px-3 py-1.5 text-xs font-bold text-[#0369a1] transition hover:bg-sky-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] disabled:opacity-60"
                >
                    {locating ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                        <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{locating ? 'Mengambil lokasi...' : 'Ambil Lokasi Saat Ini (GPS)'}</span>
                </button>
                {savedAddress && (
                    <button
                        type="button"
                        onClick={() => onLocated(savedAddress)}
                        className="tactile-press inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-ink/15 bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-sky-300 hover:bg-sky-50/60"
                    >
                        <MapPin className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
                        <span>Pakai alamat profil</span>
                    </button>
                )}
            </div>
            {locError && (
                <p role="alert" className="mt-1.5 text-[0.72rem] font-medium text-rose-700">
                    {locError}
                </p>
            )}
        </div>
    );
}

function DeliveryFields({
    method,
    setMethod,
    address,
    setAddress,
    preference,
    setPreference,
    fee,
    savedAddress = '',
}) {
    const fieldClass =
        'mt-1.5 min-h-11 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink transition focus:outline-none focus:ring-2 focus:ring-[#0284c7]';

    return (
        <div className="space-y-3.5">
            <label className="block text-xs font-bold text-ink">
                Cara menerima cucian setelah selesai
                <select
                    className={fieldClass}
                    value={method}
                    onChange={(event) => setMethod(event.target.value)}
                >
                    <option value="outlet">Ambil sendiri di outlet</option>
                    <option value="courier">Diantar kurir ke alamat</option>
                </select>
            </label>

            {method === 'courier' && (
                <div>
                    <label className="block text-xs font-bold text-ink">
                        Alamat pengantaran
                        <textarea
                            className={fieldClass}
                            rows={3}
                            minLength={8}
                            maxLength={1000}
                            required
                            value={address}
                            onChange={(event) => setAddress(event.target.value)}
                            placeholder="Jalan, nomor rumah, desa, dan patokan"
                        />
                    </label>
                    <LocationButton onLocated={setAddress} savedAddress={savedAddress} />
                    <span className="mt-1.5 block text-[0.72rem] font-normal text-muted">
                        Biaya antar {formatPrice(fee)}. Tunai dibayarkan kepada kurir saat laundry diterima.
                    </span>
                </div>
            )}

            <div>
                <span className="block text-xs font-bold text-ink">Pilihan pembayaran</span>
                <div className="mt-1.5 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Pilihan pembayaran">
                    {Object.entries(PAYMENT_PREFERENCES).map(([value, label]) => {
                        const active = preference === value;
                        return (
                            <button
                                key={value}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setPreference(value)}
                                className={`tactile-press min-h-11 rounded-xl border px-3 py-2 text-xs font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                                    active
                                        ? 'border-[#0284c7] bg-sky-50 text-[#0369a1] ring-1 ring-sky-300'
                                        : 'border-ink/15 bg-white text-muted hover:border-sky-300 hover:text-ink'
                                }`}
                            >
                                {label}
                            </button>
                        );
                    })}
                </div>
                <span className="mt-1.5 block text-[0.72rem] text-muted">
                    Pembayaran dicatat setelah diterima oleh PJ Laundry.
                </span>
            </div>
        </div>
    );
}

function OrderDeliveryEditor({ order, fee, onUpdated }) {
    const [editing, setEditing] = useState(false);
    const [method, setMethod] = useState(order.delivery_method ?? 'outlet');
    const [address, setAddress] = useState(order.delivery_address ?? order.pickup_address ?? '');
    const [preference, setPreference] = useState(order.payment_preference ?? 'cash');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function save(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const response = await fetch(`/api/v1/orders/${order.id}/delivery`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...authHeaders(),
                },
                body: JSON.stringify({
                    delivery_method: method,
                    delivery_address: method === 'courier' ? address : null,
                    payment_preference: preference,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(
                    Object.values(data.errors ?? {}).flat()[0] ??
                        data.message ??
                        'Gagal memperbarui pengantaran.',
                );
            }
            onUpdated(data.order);
            setEditing(false);
        } catch (failure) {
            setError(failure.message || 'Gagal memperbarui pengantaran.');
        } finally {
            setBusy(false);
        }
    }

    if (!order.can_change_delivery) return null;

    return editing ? (
        <form
            className="mt-4 rounded-2xl border border-sky-200/80 bg-white/85 p-4"
            onSubmit={save}
        >
            <DeliveryFields
                {...{ method, setMethod, address, setAddress, preference, setPreference, fee }}
            />
            {error && (
                <p role="alert" className="mt-2.5 text-xs font-semibold text-rose-700">
                    {error}
                </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    type="submit"
                    disabled={busy}
                    className="btn-fresh-primary tactile-press inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-60"
                >
                    {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                    <span>Simpan pilihan</span>
                </button>
                <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="btn-fresh-secondary min-h-11 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                    Batal
                </button>
            </div>
        </form>
    ) : (
        <button
            type="button"
            className="tactile-press mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-sky-200/90 bg-sky-50/80 px-3.5 py-1.5 text-xs font-bold text-[#0369a1] transition hover:bg-sky-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
            onClick={() => setEditing(true)}
        >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ubah pengantaran &amp; pembayaran</span>
        </button>
    );
}

function OrderProgressStepper({ status }) {
    if (status === 'cancelled') {
        return (
            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/85 px-4 py-3 text-xs font-semibold text-rose-900">
                <XCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <span>Pesanan ini telah dibatalkan.</span>
            </div>
        );
    }

    const activeIndex = Math.max(
        0,
        ORDER_STEPS.findIndex((step) => step.key === status),
    );
    const progressPercent = (activeIndex / (ORDER_STEPS.length - 1)) * 100;

    return (
        <div className="mt-5 rounded-2xl border border-ink/8 bg-white/70 px-3 py-4 sm:px-5">
            <div className="relative">
                <div
                    className="absolute top-3.5 right-4 left-4 h-1 rounded-full bg-sky-100"
                    aria-hidden="true"
                />
                <div
                    className="absolute top-3.5 left-4 h-1 rounded-full bg-gradient-to-r from-[#0369a1] to-[#38bdf8] transition-all duration-300"
                    style={{ width: `calc((100% - 2rem) * ${progressPercent / 100})` }}
                    aria-hidden="true"
                />

                <ol className="relative z-10 grid grid-cols-5 gap-1" aria-label="Progres pesanan">
                    {ORDER_STEPS.map((step, index) => {
                        const isCompleted =
                            index < activeIndex || (index === activeIndex && status === 'delivered');
                        const isCurrent = index === activeIndex && status !== 'delivered';

                        return (
                            <li
                                key={step.key}
                                className="flex flex-col items-center text-center"
                                aria-current={isCurrent ? 'step' : undefined}
                            >
                                <span
                                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-200 ${
                                        isCompleted
                                            ? 'border-[#0369a1] bg-[#0369a1] text-white'
                                            : isCurrent
                                              ? 'step-active-pulse border-[#0284c7] bg-white text-[#0369a1]'
                                              : 'border-sky-200 bg-white text-muted/60'
                                    }`}
                                >
                                    {isCompleted ? (
                                        <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                                    ) : (
                                        <span>{index + 1}</span>
                                    )}
                                </span>
                                <span
                                    className={`mt-2 text-[0.68rem] leading-tight sm:text-xs ${
                                        isCurrent || isCompleted
                                            ? 'font-bold text-ink'
                                            : 'font-medium text-muted/70'
                                    }`}
                                >
                                    {step.label}
                                </span>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </div>
    );
}

/**
 * Halaman pemesanan laundry.
 * Full-Width Catalog (opacity 0.72) + Floating Basket Dock + Slide-Over Checkout Drawer (opacity 0.90)
 * dengan dukungan penuh Delivery Workflow, Payment Preference, & OrderDeliveryEditor.
 *
 * @param {{ profile: object, user: object, onLogout: () => void }} props
 */
function OrderPage({ profile, user, onLogout, onUserUpdated }) {
    const [view, setView] = useState('new');
    const [activeFilter, setActiveFilter] = useState('all');
    const [historyFilter, setHistoryFilter] = useState('all');
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    const [ordersError, setOrdersError] = useState('');

    // State form profil user
    const [profileForm, setProfileForm] = useState({
        name: user.name ?? '',
        phone: user.phone ?? '',
        address: user.address ?? '',
    });
    const [profileSaving, setProfileSaving] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [profileSuccess, setProfileSuccess] = useState('');

    // State form ubah kata sandi
    const [passwordForm, setPasswordForm] = useState({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const [showPasswords, setShowPasswords] = useState(false);
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    useEffect(() => {
        setProfileForm({
            name: user.name ?? '',
            phone: user.phone ?? '',
            address: user.address ?? '',
        });
    }, [user.name, user.phone, user.address]);

    const allServices = profile.services.flatMap((group) => group.services);
    const bookableServices = allServices.filter((s) => s.id !== 'pickup');
    const pickupService = profile.pickup_service;
    const outlets = profile.outlets ?? [];
    const activeOutlets = outlets.filter((o) => o.is_active);
    const courierDeliveryFee = profile.courier_delivery_fee ?? 0;

    const [selectedItems, setSelectedItems] = useState([]);
    const [pickupRequested, setPickupRequested] = useState(false);
    const [pickupAddress, setPickupAddress] = useState(() => user.address ?? '');
    const [pickupScheduledAt, setPickupScheduledAt] = useState('');
    const [deliveryMethod, setDeliveryMethod] = useState('outlet');
    const [deliveryAddress, setDeliveryAddress] = useState(() => user.address ?? '');
    const [paymentPreference, setPaymentPreference] = useState('cash');
    const [outlet, setOutlet] = useState(() => activeOutlets[0]?.name ?? '');
    const [notes, setNotes] = useState('');

    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [isHeaderHidden, setIsHeaderHidden] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [popKey, setPopKey] = useState(0);
    const [submitState, setSubmitState] = useState('idle');
    const [submitError, setSubmitError] = useState('');
    const [lastOrder, setLastOrder] = useState(null);

    const toastTimerRef = useRef(null);
    const lastScrollYRef = useRef(0);

    useEffect(() => {
        function handleScroll() {
            const currentY = window.scrollY;
            const delta = currentY - lastScrollYRef.current;

            if (currentY < 56) {
                setIsHeaderHidden(false);
            } else if (delta > 8) {
                setIsHeaderHidden(true);
            } else if (delta < -6) {
                setIsHeaderHidden(false);
            }

            lastScrollYRef.current = currentY;
        }

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    function showToast(message) {
        setToastMessage(message);
        if (toastTimerRef.current) {
            window.clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = window.setTimeout(() => {
            setToastMessage('');
        }, 2400);
    }

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) {
                window.clearTimeout(toastTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (!isCheckoutOpen) return undefined;

        document.body.style.overflow = 'hidden';

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                setIsCheckoutOpen(false);
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isCheckoutOpen]);

    const fetchOrders = useCallback(async () => {
        setLoadingOrders(true);
        setOrdersError('');
        try {
            const response = await fetch('/api/v1/orders', {
                headers: { Accept: 'application/json', ...authHeaders() },
            });
            if (response.status === 401) {
                clearAuth();
                onLogout('Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.');
                return;
            }
            if (!response.ok) {
                throw new Error('Gagal mengambil data pesanan.');
            }
            const data = await response.json();
            setOrders(data.orders ?? []);
        } catch (err) {
            setOrdersError(err.message || 'Terjadi kesalahan saat memuat riwayat.');
        } finally {
            setLoadingOrders(false);
        }
    }, [onLogout]);

    useEffect(() => {
        fetchOrders();
    }, [view, fetchOrders]);

    function getQuantityConfig(service) {
        if (service.quantity_type === 'weight') return { label: 'Berat', unit: 'kg', min: 0.5, step: 0.5 };
        if (service.quantity_type === 'area') return { label: 'Luas', unit: 'm²', min: 1, step: 0.5 };
        if (service.quantity_type === 'pair') return { label: 'Jumlah', unit: 'pasang', min: 1, step: 1 };
        return { label: 'Jumlah', unit: 'pcs', min: 1, step: 1 };
    }

    function addService(service) {
        const cfg = getQuantityConfig(service);
        setSelectedItems((prev) => {
            if (prev.some((i) => i.serviceId === service.id)) {
                return prev;
            }
            return [...prev, { serviceId: service.id, quantity: cfg.min }];
        });
        setPopKey((k) => k + 1);
        showToast(`${service.name} ditambahkan ke keranjang`);
    }

    function removeService(serviceId, serviceName) {
        setSelectedItems((prev) => {
            const next = prev.filter((i) => i.serviceId !== serviceId);
            if (next.length === 0) {
                setIsCheckoutOpen(false);
            }
            return next;
        });
        setPopKey((k) => k + 1);
        if (serviceName) {
            showToast(`${serviceName} dihapus dari keranjang`);
        }
    }

    function updateQuantity(serviceId, value) {
        setSelectedItems((prev) =>
            prev.map((i) => (i.serviceId === serviceId ? { ...i, quantity: value } : i)),
        );
        setPopKey((k) => k + 1);
    }

    function stepQuantity(serviceId, delta, min) {
        setSelectedItems((prev) =>
            prev.map((i) => {
                if (i.serviceId !== serviceId) return i;
                const current = Number(i.quantity) || min;
                const next = Math.max(min, Math.round((current + delta) * 100) / 100);
                return { ...i, quantity: next };
            }),
        );
        setPopKey((k) => k + 1);
    }

    function toggleQuickNote(noteText) {
        setNotes((prev) => {
            const parts = prev
                .split(';')
                .map((p) => p.trim())
                .filter(Boolean);
            if (parts.includes(noteText)) {
                return parts.filter((p) => p !== noteText).join('; ');
            }
            return [...parts, noteText].join('; ');
        });
    }

    function handleReorder(pastOrder) {
        const mappedItems = (pastOrder.items ?? [])
            .map((pastItem) => {
                const match = bookableServices.find(
                    (s) => s.id === pastItem.service_key || s.name === pastItem.name,
                );
                if (!match) return null;
                return { serviceId: match.id, quantity: Number(pastItem.quantity) || 1 };
            })
            .filter(Boolean);

        if (mappedItems.length > 0) {
            setSelectedItems(mappedItems);
        }
        if (pastOrder.outlet && activeOutlets.some((o) => o.name === pastOrder.outlet)) {
            setOutlet(pastOrder.outlet);
        }
        setPickupRequested(Boolean(pastOrder.pickup_requested));
        setPickupAddress(pastOrder.pickup_address ?? '');
        setDeliveryMethod(pastOrder.delivery_method ?? 'outlet');
        setDeliveryAddress(pastOrder.delivery_address ?? '');
        setPaymentPreference(pastOrder.payment_preference ?? 'cash');
        setSubmitState('idle');
        setSubmitError('');
        setView('new');
        setIsCheckoutOpen(true);
        showToast('Item pesanan sebelumnya dimuat ke keranjang');
    }

    function getItem(serviceId) {
        return selectedItems.find((i) => i.serviceId === serviceId);
    }

    function calculateTotal() {
        let total = selectedItems.reduce((sum, item) => {
            const service = bookableServices.find((s) => s.id === item.serviceId);
            return sum + (service ? service.price * Number(item.quantity) : 0);
        }, 0);
        if (pickupRequested && pickupService) {
            total += pickupService.price;
        }
        if (deliveryMethod === 'courier') {
            total += courierDeliveryFee;
        }
        return total;
    }

    async function handleSubmitOrder(event) {
        event.preventDefault();
        if (selectedItems.length === 0) return;
        if (activeOutlets.length > 0 && !outlet) {
            setSubmitError('Pilih outlet tujuan terlebih dahulu.');
            return;
        }

        setSubmitState('loading');
        setSubmitError('');

        const body = {
            outlet: outlet || undefined,
            items: selectedItems.map((item) => ({
                service_key: item.serviceId,
                quantity: Number(item.quantity),
            })),
            pickup_requested: pickupRequested,
            pickup_address: pickupRequested ? pickupAddress : null,
            pickup_scheduled_at: pickupRequested ? pickupScheduledAt || null : null,
            delivery_method: deliveryMethod,
            delivery_address: deliveryMethod === 'courier' ? deliveryAddress : null,
            payment_preference: paymentPreference,
            notes: notes || undefined,
        };

        try {
            const response = await fetch('/api/v1/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...authHeaders(),
                },
                body: JSON.stringify(body),
            });

            if (response.status === 401) {
                clearAuth();
                onLogout('Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.');
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                const firstError = Object.values(data.errors ?? {}).flat()[0];
                setSubmitError(firstError || data.message || 'Gagal membuat pesanan.');
                setSubmitState('error');
                return;
            }

            setLastOrder(data.order);
            setSubmitState('success');
            setIsCheckoutOpen(false);
            setSelectedItems([]);
            setPickupRequested(false);
            setPickupAddress('');
            setPickupScheduledAt('');
            setDeliveryMethod('outlet');
            setDeliveryAddress('');
            setPaymentPreference('cash');
            setNotes('');
        } catch {
            setSubmitError('Gagal terhubung ke server.');
            setSubmitState('error');
        }
    }

    async function handleSaveProfile(event) {
        event.preventDefault();
        setProfileSaving(true);
        setProfileError('');
        setProfileSuccess('');

        try {
            const response = await fetch('/api/v1/auth/profile', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...authHeaders(),
                },
                body: JSON.stringify({
                    name: profileForm.name,
                    phone: profileForm.phone || null,
                    address: profileForm.address || null,
                }),
            });

            if (response.status === 401) {
                clearAuth();
                onLogout('Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.');
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                const firstError = Object.values(data.errors ?? {}).flat()[0];
                setProfileError(firstError || data.message || 'Gagal menyimpan profil.');
                return;
            }

            if (data.user) {
                onUserUpdated?.(data.user);
                if (data.user.address) {
                    if (!pickupAddress) setPickupAddress(data.user.address);
                    if (!deliveryAddress) setDeliveryAddress(data.user.address);
                }
            }
            setProfileSuccess(data.message || 'Profil berhasil diperbarui.');
            showToast('Profil berhasil disimpan');
        } catch {
            setProfileError('Gagal terhubung ke server. Coba lagi.');
        } finally {
            setProfileSaving(false);
        }
    }

    async function handleSavePassword(event) {
        event.preventDefault();
        setPasswordSaving(true);
        setPasswordError('');
        setPasswordSuccess('');

        try {
            const response = await fetch('/api/v1/auth/password', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...authHeaders(),
                },
                body: JSON.stringify(passwordForm),
            });

            if (response.status === 401) {
                clearAuth();
                onLogout('Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.');
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                const firstError = Object.values(data.errors ?? {}).flat()[0];
                setPasswordError(firstError || data.message || 'Gagal memperbarui kata sandi.');
                return;
            }

            setPasswordForm({ current_password: '', password: '', password_confirmation: '' });
            setPasswordSuccess(data.message || 'Kata sandi berhasil diperbarui.');
            showToast('Kata sandi berhasil diperbarui');
        } catch {
            setPasswordError('Gagal terhubung ke server. Coba lagi.');
        } finally {
            setPasswordSaving(false);
        }
    }

    async function handleLogout() {
        try {
            await fetch('/api/v1/auth/logout', {
                method: 'POST',
                headers: { Accept: 'application/json', ...authHeaders() },
            });
        } catch {
            // Lanjutkan meski request logout gagal
        } finally {
            clearAuth();
            onLogout();
        }
    }

    const total = calculateTotal();
    const activeOrders = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status));
    const completedOrdersCount = orders.filter((o) => o.status === 'delivered').length;
    const userInitials = (user.name || 'U')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
    const profileMapsMatch = profileForm.address?.match(/https:\/\/maps\.google\.com\/\?q=[^\s]+/);
    const profileMapsUrl = profileMapsMatch ? profileMapsMatch[0] : '';
    const filteredGroups = profile.services.filter((group) =>
        matchesCategoryFilter(group.category, activeFilter),
    );
    const filteredHistory = orders.filter((order) => {
        if (historyFilter === 'all') return true;
        if (historyFilter === 'active') {
            return ['pending', 'confirmed', 'processing', 'ready'].includes(order.status);
        }
        return order.status === historyFilter;
    });

    return (
        <div className="fresh-mesh-bg relative min-h-screen text-ink">
            <SoapBubbles variant="subtle" />

            {/* Live Toast Feedback */}
            {toastMessage && (
                <div
                    role="status"
                    aria-live="polite"
                    className="pointer-events-none fixed top-22 right-4 left-4 z-50 flex justify-center"
                >
                    <div className="glass-nav animate-toast-arrive inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-ink shadow-lg">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        <span>{toastMessage}</span>
                    </div>
                </div>
            )}

            {/* Floating Glass Topbar Ringkas + Auto-Hide saat Scroll ke Bawah */}
            <header
                className={`sticky top-0 z-40 px-3 pt-3 transition-all duration-300 ease-out sm:px-6 ${
                    isHeaderHidden
                        ? 'pointer-events-none -translate-y-full opacity-0'
                        : 'translate-y-0 opacity-100'
                }`}
            >
                <div className="glass-nav mx-auto max-w-6xl rounded-2xl px-4 py-2 sm:rounded-full sm:px-5 sm:py-0">
                    <div className="flex min-h-12 items-center justify-between gap-3 sm:h-15">
                        <a
                            href="/"
                            className="flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-ink no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                        >
                            {profile.logo_url && (
                                <img
                                    className="h-8 w-8 object-contain"
                                    src={profile.logo_url}
                                    alt="Logo PJ Laundry"
                                    width="32"
                                    height="32"
                                />
                            )}
                            <span className="tracking-wide">
                                PJ <strong className="font-bold text-[#0369a1]">LAUNDRY</strong>
                            </span>
                        </a>

                        {/* Navigasi Desktop — Teks bersih tanpa ikon berlebihan */}
                        <nav
                            className="hidden items-center gap-1 md:flex"
                            role="tablist"
                            aria-label="Navigasi pelanggan"
                        >
                            {[
                                { key: 'new', label: 'Pesan' },
                                {
                                    key: 'history',
                                    label: 'Riwayat',
                                    badge: orders.length > 0 ? orders.length : null,
                                },
                                { key: 'profile', label: 'Profil' },
                            ].map(({ key, label, badge }) => {
                                const isActive = view === key;
                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setView(key)}
                                        className={`tactile-press inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                                            isActive
                                                ? 'btn-fresh-primary'
                                                : 'text-ink/80 hover:bg-white/80 hover:text-ink'
                                        }`}
                                    >
                                        <span>{label}</span>
                                        {badge && (
                                            <span
                                                className={`rounded-full px-1.5 py-0.5 text-[0.68rem] font-bold ${
                                                    isActive
                                                        ? 'bg-white/25 text-white'
                                                        : 'bg-sky-100 text-[#0369a1]'
                                                }`}
                                            >
                                                {badge}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </nav>

                        {/* Kanan: Avatar ringkas (tombol Keluar dipindah ke Profil) */}
                        <div className="flex items-center gap-2">
                            {view === 'new' &&
                                selectedItems.length > 0 &&
                                submitState !== 'success' && (
                                    <button
                                        type="button"
                                        onClick={() => setIsCheckoutOpen(true)}
                                        aria-label={`Buka keranjang (${selectedItems.length} layanan)`}
                                        className="tactile-press inline-flex h-10 items-center gap-1.5 rounded-full border border-sky-300/80 bg-sky-50/90 px-3 text-xs font-bold text-[#0369a1] transition hover:bg-sky-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                                    >
                                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                                        <span
                                            key={popKey}
                                            className="animate-tactile-pop tabular-nums"
                                        >
                                            {selectedItems.length}
                                        </span>
                                    </button>
                                )}

                            <button
                                type="button"
                                onClick={() => setView('profile')}
                                aria-label={`Profil ${user.name}`}
                                className={`tactile-press inline-flex min-h-10 items-center gap-2 rounded-full border p-1 pr-3 text-xs font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                                    view === 'profile'
                                        ? 'border-[#0284c7] bg-sky-50 text-[#0369a1]'
                                        : 'border-ink/12 bg-white/80 text-ink hover:bg-white'
                                }`}
                            >
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#0369a1] to-[#38bdf8] text-xs font-bold text-white">
                                    {userInitials}
                                </span>
                                <span className="hidden max-w-28 truncate sm:inline">
                                    {user.name}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Mobile Nav Row — Teks ringkas tanpa ikon */}
                    <nav
                        className="mt-1.5 grid grid-cols-3 gap-1 border-t border-ink/8 pt-1.5 md:hidden"
                        role="tablist"
                        aria-label="Navigasi pelanggan seluler"
                    >
                        {[
                            { key: 'new', label: 'Pesan' },
                            { key: 'history', label: 'Riwayat' },
                            { key: 'profile', label: 'Profil' },
                        ].map(({ key, label }) => {
                            const isActive = view === key;
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setView(key)}
                                    className={`tactile-press min-h-10 rounded-xl px-2 py-1.5 text-xs font-bold transition ${
                                        isActive
                                            ? 'btn-fresh-primary'
                                            : 'text-muted hover:bg-white/75 hover:text-ink'
                                    }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </nav>
                </div>
            </header>

            <main className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-36 sm:px-6">
                {/* Pintasan otomatis bila login menggunakan akun admin/staf di halaman pelanggan */}
                {user?.role && user.role !== 'customer' && (
                    <div className="glass-panel mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-sky-300/80 bg-sky-50/85 px-4 py-3.5 text-sm">
                        <p className="font-semibold text-ink">
                            Anda masuk sebagai <strong className="text-[#0369a1]">{user.role}</strong>. Untuk mengelola antrean, pembayaran, dan staf, buka Workspace Admin/Kasir.
                        </p>
                        <a
                            href="/admin/login"
                            className="btn-fresh-primary tactile-press inline-flex min-h-10 items-center rounded-xl px-4 py-2 text-xs font-bold no-underline"
                        >
                            Buka Workspace Admin
                        </a>
                    </div>
                )}

                {/* Active Orders Overview Banner (preserved from origin/main) */}
                {view === 'new' && submitState === 'idle' && activeOrders.length > 0 && (
                    <section
                        className="glass-panel stagger-item mb-6 rounded-2xl p-4 sm:p-5"
                        style={{ '--stagger-i': 0 }}
                        aria-labelledby="customer-overview-title"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2
                                    id="customer-overview-title"
                                    className="font-display text-lg font-semibold text-ink"
                                >
                                    Pesanan aktif Anda ({activeOrders.length})
                                </h2>
                                <p className="text-xs text-muted">
                                    Ketuk pesanan untuk memantau progres, pengantaran, atau status pembayaran.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setView('history')}
                                className="text-xs font-bold text-[#0369a1] underline underline-offset-4 hover:text-ink"
                            >
                                Lihat semua
                            </button>
                        </div>
                        <div className="mt-3 grid gap-2 sm:grid-cols-3">
                            {activeOrders.slice(0, 3).map((order) => (
                                <button
                                    key={order.id}
                                    type="button"
                                    onClick={() => setView('history')}
                                    className="tactile-press flex min-h-11 items-center justify-between gap-2 rounded-xl border border-ink/10 bg-white/80 px-3.5 py-2.5 text-left text-xs transition hover:border-sky-300 hover:bg-white"
                                >
                                    <strong className="font-mono text-ink">
                                        {order.order_number}
                                    </strong>
                                    <span
                                        className={`rounded-full border px-2 py-0.5 text-[0.7rem] font-bold ${
                                            STATUS_BADGE_CLASS[order.status] ??
                                            'border-ink/15 bg-white text-ink'
                                        }`}
                                    >
                                        {STATUS_LABEL[order.status] ?? order.status}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* ===== TAB: PESAN BARU (Full-Width 3-Column Catalog) ===== */}
                {view === 'new' && (
                    <div>
                        {submitState === 'success' && lastOrder ? (
                            <div className="glass-panel animate-tactile-pop mx-auto max-w-md rounded-3xl p-8 text-center">
                                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                                    <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                                </div>
                                <h2 className="font-display text-2xl font-semibold text-ink">
                                    Pesanan diterima!
                                </h2>
                                <p className="mt-2 text-sm text-muted">Nomor pesanan Anda:</p>
                                <p className="mt-1 rounded-xl bg-sky-50/90 py-2 font-mono text-lg font-bold text-[#0369a1]">
                                    {lastOrder.order_number}
                                </p>

                                <div className="mt-5 grid gap-2 rounded-2xl border border-ink/8 bg-white/75 p-4 text-left text-sm">
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted">Total estimasi</span>
                                        <strong className="tabular-nums text-ink">
                                            {formatPrice(lastOrder.total_price)}
                                        </strong>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted">Outlet</span>
                                        <strong className="text-ink">{lastOrder.outlet}</strong>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted">Status</span>
                                        <strong className="text-[#0369a1]">
                                            {STATUS_LABEL[lastOrder.status] ?? lastOrder.status}
                                        </strong>
                                    </div>
                                </div>

                                <p className="mt-4 text-xs leading-relaxed text-muted">
                                    Tim kami akan segera menghubungi Anda untuk konfirmasi pesanan.
                                </p>

                                <div className="mt-6 flex flex-col gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => setSubmitState('idle')}
                                        className="btn-fresh-primary tactile-press min-h-12 w-full rounded-xl px-4 py-2.5 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                                    >
                                        Buat Pesanan Lagi
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setView('history')}
                                        className="btn-fresh-secondary tactile-press min-h-12 w-full rounded-xl px-4 py-2.5 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                                    >
                                        Pantau di Riwayat Pesanan
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div>
                                {/* Header & Filter Kategori */}
                                <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                                    <div>
                                        <h1 className="font-display text-2xl font-semibold text-ink sm:text-4xl">
                                            Pilih Layanan Cucian
                                        </h1>
                                        <p className="mt-1.5 text-sm text-muted sm:text-base">
                                            Ketuk layanan untuk memasukkan ke keranjang, lalu atur penjemputan, pengantaran, dan pembayaran di panel konfirmasi.
                                        </p>
                                    </div>

                                    <div
                                        className="flex flex-wrap gap-2"
                                        role="group"
                                        aria-label="Filter kategori layanan"
                                    >
                                        {CATEGORY_FILTERS.map((filter) => {
                                            const isActive = activeFilter === filter.key;

                                            return (
                                                <button
                                                    key={filter.key}
                                                    type="button"
                                                    aria-pressed={isActive}
                                                    onClick={() => setActiveFilter(filter.key)}
                                                    className={`tactile-press min-h-11 rounded-full px-4 py-2 text-xs font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] sm:text-sm ${
                                                        isActive
                                                            ? 'btn-fresh-primary'
                                                            : 'glass-badge text-ink/80 hover:bg-white/95 hover:text-ink'
                                                    }`}
                                                >
                                                    {filter.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Grid Layanan Full-Width (3 Kolom di Desktop, Staggered Entrance) */}
                                {filteredGroups.map((group) => (
                                    <section key={group.category} className="mb-9 last:mb-0">
                                        <div className="mb-3.5 flex items-center justify-between gap-2">
                                            <h2 className="text-xs font-bold tracking-wider uppercase text-[#0369a1]">
                                                {group.category}
                                            </h2>
                                            <span className="text-xs font-medium text-muted">
                                                {group.services.filter((s) => s.id !== 'pickup').length}{' '}
                                                pilihan
                                            </span>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                            {group.services
                                                .filter((s) => s.id !== 'pickup')
                                                .map((service, cardIndex) => {
                                                    const item = getItem(service.id);
                                                    const isSelected = Boolean(item);
                                                    const cfg = getQuantityConfig(service);
                                                    const Icon =
                                                        SERVICE_ICONS[service.id] ?? WashingMachine;
                                                    const subtotal = isSelected
                                                        ? service.price *
                                                          (Number(item.quantity) || 0)
                                                        : 0;

                                                    return (
                                                        <article
                                                            key={service.id}
                                                            style={{ '--stagger-i': cardIndex }}
                                                            className={`glass-card glass-sheen stagger-item flex flex-col rounded-2xl p-5 hover:-translate-y-1 ${
                                                                isSelected
                                                                    ? 'glass-card--selected'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <div className="flex items-start justify-between gap-2.5">
                                                                <span
                                                                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition-colors duration-200 ${
                                                                        isSelected
                                                                            ? 'border-[#0284c7] bg-[#0284c7] text-white'
                                                                            : 'border-sky-200/80 bg-sky-50/90 text-[#0369a1]'
                                                                    }`}
                                                                    aria-hidden="true"
                                                                >
                                                                    <Icon className="h-5 w-5" />
                                                                </span>

                                                                <div className="flex items-center gap-1.5">
                                                                    {service.estimate && (
                                                                        <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-[0.72rem] font-bold text-muted">
                                                                            <Clock
                                                                                className="h-3 w-3 text-[#0369a1]"
                                                                                aria-hidden="true"
                                                                            />
                                                                            {service.estimate}
                                                                        </span>
                                                                    )}
                                                                    {/* Morphing Status Icon */}
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className={`morph-icon inline-flex h-7 w-7 items-center justify-center rounded-full ${
                                                                            isSelected
                                                                                ? 'scale-100 rotate-0 bg-emerald-500 text-white opacity-100'
                                                                                : 'scale-75 -rotate-90 bg-transparent text-transparent opacity-0'
                                                                        }`}
                                                                    >
                                                                        <Check
                                                                            className="h-3.5 w-3.5"
                                                                            strokeWidth={3}
                                                                        />
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <h3 className="mt-3.5 font-display text-lg font-semibold leading-snug text-ink">
                                                                {service.name}
                                                            </h3>

                                                            {service.details && (
                                                                <p className="mt-1 text-xs leading-relaxed text-muted">
                                                                    {service.details}
                                                                </p>
                                                            )}

                                                            <p className="mt-3.5 font-display text-xl font-semibold tabular-nums text-[#0369a1]">
                                                                {formatPrice(service.price)}
                                                                <span className="font-sans text-xs font-medium text-muted">
                                                                    {' '}
                                                                    / {service.unit}
                                                                </span>
                                                            </p>

                                                            <div className="mt-auto pt-4">
                                                                {!isSelected ? (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            addService(service)
                                                                        }
                                                                        className="btn-fresh-secondary tactile-press flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#0369a1] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                                                                    >
                                                                        <Plus
                                                                            className="morph-icon h-4 w-4"
                                                                            aria-hidden="true"
                                                                        />
                                                                        <span>Tambah layanan</span>
                                                                    </button>
                                                                ) : (
                                                                    <div className="space-y-2.5 border-t border-sky-200/80 pt-3">
                                                                        <div className="flex items-center justify-between gap-2">
                                                                            <div className="inline-flex items-center overflow-hidden rounded-xl border border-sky-300/90 bg-white">
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() =>
                                                                                        stepQuantity(
                                                                                            service.id,
                                                                                            -cfg.step,
                                                                                            cfg.min,
                                                                                        )
                                                                                    }
                                                                                    aria-label={`Kurangi ${service.name}`}
                                                                                    className="flex h-11 w-10 items-center justify-center border-r border-ink/10 text-ink transition hover:bg-sky-50 focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[#0284c7]"
                                                                                >
                                                                                    <Minus
                                                                                        className="h-3.5 w-3.5"
                                                                                        aria-hidden="true"
                                                                                    />
                                                                                </button>
                                                                                <input
                                                                                    id={`qty-${service.id}`}
                                                                                    aria-label={`${cfg.label} ${service.name} (${cfg.unit})`}
                                                                                    type="number"
                                                                                    inputMode="decimal"
                                                                                    min={cfg.min}
                                                                                    step={cfg.step}
                                                                                    value={
                                                                                        item?.quantity ??
                                                                                        cfg.min
                                                                                    }
                                                                                    onChange={(e) =>
                                                                                        updateQuantity(
                                                                                            service.id,
                                                                                            e.target
                                                                                                .value,
                                                                                        )
                                                                                    }
                                                                                    className="h-11 w-14 bg-transparent text-center text-sm font-bold tabular-nums text-ink focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                                                                />
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() =>
                                                                                        stepQuantity(
                                                                                            service.id,
                                                                                            cfg.step,
                                                                                            cfg.min,
                                                                                        )
                                                                                    }
                                                                                    aria-label={`Tambah ${service.name}`}
                                                                                    className="flex h-11 w-10 items-center justify-center border-l border-ink/10 text-ink transition hover:bg-sky-50 focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[#0284c7]"
                                                                                >
                                                                                    <Plus
                                                                                        className="h-3.5 w-3.5"
                                                                                        aria-hidden="true"
                                                                                    />
                                                                                </button>
                                                                            </div>

                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    removeService(
                                                                                        service.id,
                                                                                        service.name,
                                                                                    )
                                                                                }
                                                                                aria-label={`Hapus ${service.name}`}
                                                                                className="tactile-press inline-flex h-11 w-11 items-center justify-center rounded-xl border border-rose-200 bg-white/85 text-rose-700 transition hover:bg-rose-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                                                                            >
                                                                                <Trash2
                                                                                    className="h-4 w-4"
                                                                                    aria-hidden="true"
                                                                                />
                                                                            </button>
                                                                        </div>

                                                                        <div className="flex items-center justify-between text-xs">
                                                                            <span className="text-muted">
                                                                                Subtotal ({item.quantity}{' '}
                                                                                {cfg.unit})
                                                                            </span>
                                                                            <strong className="tabular-nums text-ink">
                                                                                {formatPrice(
                                                                                    subtotal,
                                                                                )}
                                                                            </strong>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </article>
                                                    );
                                                })}
                                        </div>
                                    </section>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ===== TAB: RIWAYAT (Preserving Full Delivery, Payment, & Delivery Editor) ===== */}
                {view === 'history' && (
                    <div>
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                                    Riwayat Pesanan
                                </h1>
                                <p className="mt-1 text-sm text-muted">
                                    Pantau progres cucian, status penjemputan/pengantaran, dan pembayaran Anda.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={fetchOrders}
                                disabled={loadingOrders}
                                className="btn-fresh-secondary tactile-press inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] disabled:opacity-60"
                            >
                                <RefreshCw
                                    className={`h-3.5 w-3.5 ${loadingOrders ? 'animate-spin' : ''}`}
                                    aria-hidden="true"
                                />
                                <span>Muat ulang</span>
                            </button>
                        </div>

                        {orders.length > 0 && (
                            <div
                                className="mb-6 flex flex-wrap gap-2"
                                role="group"
                                aria-label="Filter status riwayat pesanan"
                            >
                                {HISTORY_FILTERS.map((filter) => {
                                    const active = historyFilter === filter.key;
                                    return (
                                        <button
                                            key={filter.key}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setHistoryFilter(filter.key)}
                                            className={`tactile-press min-h-11 rounded-full px-4 py-2 text-xs font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                                                active
                                                    ? 'btn-fresh-primary'
                                                    : 'glass-badge text-ink/80 hover:bg-white/95 hover:text-ink'
                                            }`}
                                        >
                                            {filter.label}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {loadingOrders && (
                            <div
                                role="status"
                                className="glass-panel flex items-center justify-center gap-3 rounded-3xl py-12 text-sm font-semibold text-muted"
                            >
                                <Loader2 className="h-5 w-5 animate-spin text-[#0369a1]" aria-hidden="true" />
                                <span>Memuat riwayat pesanan Anda...</span>
                            </div>
                        )}

                        {ordersError && (
                            <div
                                role="alert"
                                className="glass-panel flex flex-col items-center gap-3 rounded-3xl p-8 text-center"
                            >
                                <AlertCircle className="h-8 w-8 text-rose-600" aria-hidden="true" />
                                <p className="text-sm font-semibold text-rose-800">{ordersError}</p>
                                <button
                                    type="button"
                                    onClick={fetchOrders}
                                    className="btn-fresh-secondary min-h-11 rounded-xl px-5 py-2 text-sm font-bold"
                                >
                                    Coba Lagi
                                </button>
                            </div>
                        )}

                        {!loadingOrders && !ordersError && orders.length === 0 && (
                            <div className="glass-panel flex flex-col items-center rounded-3xl p-10 text-center">
                                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100/90 text-[#0369a1]">
                                    <PackageCheck className="h-7 w-7" aria-hidden="true" />
                                </span>
                                <h2 className="font-display text-xl font-semibold text-ink">
                                    Belum ada riwayat pesanan
                                </h2>
                                <p className="mt-1.5 max-w-sm text-sm text-muted">
                                    Pesanan yang Anda kirim akan muncul di sini lengkap dengan pelacakan status 5 tahap.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setView('new')}
                                    className="btn-fresh-primary mt-5 min-h-11 rounded-xl px-5 py-2.5 text-sm font-bold"
                                >
                                    Buat Pesanan Pertama
                                </button>
                            </div>
                        )}

                        {!loadingOrders &&
                            !ordersError &&
                            orders.length > 0 &&
                            filteredHistory.length === 0 && (
                                <div className="glass-panel rounded-3xl p-8 text-center">
                                    <p className="text-sm text-muted">
                                        Tidak ada pesanan pada kategori status ini.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setHistoryFilter('all')}
                                        className="btn-fresh-secondary mt-4 min-h-11 rounded-xl px-4 py-2 text-xs font-bold"
                                    >
                                        Tampilkan Semua
                                    </button>
                                </div>
                            )}

                        {!loadingOrders && !ordersError && filteredHistory.length > 0 && (
                            <div className="flex flex-col gap-5">
                                {filteredHistory.map((order, index) => (
                                    <article
                                        key={order.id}
                                        style={{ '--stagger-i': index }}
                                        className="glass-panel stagger-item rounded-3xl p-5 sm:p-6"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p className="font-mono text-sm font-bold text-ink sm:text-base">
                                                    {order.order_number}
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted">
                                                    {order.created_at
                                                        ? new Date(
                                                              order.created_at,
                                                          ).toLocaleDateString('id-ID', {
                                                              day: 'numeric',
                                                              month: 'long',
                                                              year: 'numeric',
                                                          })
                                                        : ''}
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`rounded-full border px-3 py-1 text-xs font-bold ${
                                                        order.refunded
                                                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                                                            : order.paid
                                                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                                              : 'border-ink/15 bg-white/80 text-muted'
                                                    }`}
                                                >
                                                    {order.refunded
                                                        ? 'Dana dikembalikan'
                                                        : order.paid
                                                          ? 'Lunas'
                                                          : `Belum bayar (${PAYMENT_PREFERENCES[order.payment_preference] ?? 'Tunai'})`}
                                                </span>
                                                <span
                                                    className={`rounded-full border px-3 py-1 text-xs font-bold ${
                                                        STATUS_BADGE_CLASS[order.status] ??
                                                        'border-ink/15 bg-white text-ink'
                                                    }`}
                                                >
                                                    {STATUS_LABEL[order.status] ?? order.status}
                                                </span>
                                            </div>
                                        </div>

                                        <OrderProgressStepper status={order.status} />

                                        <ul className="mt-4 flex flex-col gap-1.5 text-sm text-muted">
                                            {(order.items ?? []).map((item, idx) => (
                                                <li
                                                    key={idx}
                                                    className="flex justify-between gap-2"
                                                >
                                                    <span className="min-w-0">
                                                        {item.name} × {item.quantity} {item.unit}
                                                    </span>
                                                    <span className="shrink-0 font-bold tabular-nums text-ink">
                                                        {formatPrice(item.subtotal)}
                                                    </span>
                                                </li>
                                            ))}
                                            {order.pickup_requested && (
                                                <li className="flex justify-between gap-2">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Truck
                                                            className="h-3.5 w-3.5 text-[#0369a1]"
                                                            aria-hidden="true"
                                                        />
                                                        Penjemputan kurir
                                                    </span>
                                                    <span className="font-semibold text-ink">
                                                        {PICKUP_LABELS[order.pickup_status] ?? 'Diminta'}
                                                    </span>
                                                </li>
                                            )}
                                        </ul>

                                        {/* Delivery, Pickup & Payment Workflow Details */}
                                        <div className="mt-4 grid gap-2 rounded-2xl border border-ink/8 bg-white/65 p-3.5 text-xs text-muted sm:grid-cols-2">
                                            <div>
                                                <span className="font-bold text-ink">
                                                    Cucian masuk:{' '}
                                                </span>
                                                {order.pickup_requested
                                                    ? PICKUP_LABELS[order.pickup_status] ??
                                                      'Dijemput kurir'
                                                    : 'Diantar sendiri'}
                                            </div>
                                            <div>
                                                <span className="font-bold text-ink">
                                                    Pengantaran:{' '}
                                                </span>
                                                {DELIVERY_LABELS[order.delivery_status] ??
                                                    'Ambil di outlet'}
                                            </div>
                                            {order.pickup_address && (
                                                <div className="sm:col-span-2">
                                                    <span className="font-bold text-ink">
                                                        Alamat jemput:{' '}
                                                    </span>
                                                    {order.pickup_address}
                                                </div>
                                            )}
                                            {order.delivery_address && (
                                                <div className="sm:col-span-2">
                                                    <span className="font-bold text-ink">
                                                        Alamat antar:{' '}
                                                    </span>
                                                    {order.delivery_address}
                                                </div>
                                            )}
                                            {order.delivery_scheduled_at && (
                                                <div className="sm:col-span-2">
                                                    <span className="font-bold text-ink">
                                                        Jadwal antar:{' '}
                                                    </span>
                                                    {new Intl.DateTimeFormat('id-ID', {
                                                        timeZone: 'Asia/Jakarta',
                                                        dateStyle: 'medium',
                                                        timeStyle: 'short',
                                                    }).format(new Date(order.delivery_scheduled_at))}{' '}
                                                    WIB
                                                </div>
                                            )}
                                            <div>
                                                <span className="font-bold text-ink">Total: </span>
                                                {order.total_confirmed
                                                    ? 'Sudah dikonfirmasi kasir'
                                                    : 'Menunggu konfirmasi kasir'}
                                            </div>
                                            {order.cancellation_reason && (
                                                <div className="text-rose-800 sm:col-span-2">
                                                    <span className="font-bold">
                                                        Alasan pembatalan:{' '}
                                                    </span>
                                                    {order.cancellation_reason}
                                                </div>
                                            )}
                                        </div>

                                        <OrderDeliveryEditor
                                            order={order}
                                            fee={courierDeliveryFee}
                                            onUpdated={(updated) =>
                                                setOrders((current) =>
                                                    current.map((item) =>
                                                        item.id === updated.id ? updated : item,
                                                    ),
                                                )
                                            }
                                        />

                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-3.5">
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs font-semibold text-muted">
                                                    {order.outlet || 'Outlet belum dipilih'}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleReorder(order)}
                                                    className="btn-fresh-secondary tactile-press inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#0369a1] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                                                >
                                                    <RotateCcw
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Pesan Lagi</span>
                                                </button>
                                            </div>
                                            <span className="font-display text-lg font-semibold tabular-nums text-[#0369a1]">
                                                {formatPrice(order.total_price)}
                                            </span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ===== TAB: PROFIL SAYA (2-Column Complete Profile Dashboard) ===== */}
                {view === 'profile' && (
                    <div>
                        <div className="mb-6">
                            <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                                Profil &amp; Pengaturan Akun
                            </h1>
                            <p className="mt-1 text-sm text-muted">
                                Kelola data diri, alamat default antar-jemput, dan keamanan kata sandi akun Anda.
                            </p>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-[320px_1fr] lg:items-start">
                            {/* Kolom Kiri: Kartu Identitas & Ringkasan Aktivitas Asli */}
                            <aside className="glass-panel rounded-3xl p-6 lg:sticky lg:top-24">
                                <div className="flex flex-col items-center text-center">
                                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#0369a1] via-[#0284c7] to-[#38bdf8] font-display text-2xl font-semibold text-white shadow-[0_12px_28px_-10px_rgba(2,132,199,0.55)]">
                                        {userInitials}
                                    </div>
                                    <h2 className="mt-4 font-display text-xl font-semibold text-ink">
                                        {user.name}
                                    </h2>
                                    <p className="mt-0.5 text-xs text-muted">{user.email}</p>
                                    <span className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50/90 px-3 py-0.5 text-[0.7rem] font-bold uppercase text-[#0369a1]">
                                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>{user.role === 'customer' ? 'Pelanggan' : user.role}</span>
                                    </span>
                                </div>

                                {/* Ringkasan Pesanan Asli */}
                                <div className="mt-6 grid grid-cols-3 gap-2 border-y border-ink/10 py-4 text-center">
                                    <div className="rounded-2xl bg-white/75 p-2.5">
                                        <strong className="block font-display text-xl font-semibold text-ink tabular-nums">
                                            {orders.length}
                                        </strong>
                                        <span className="text-[0.68rem] font-semibold text-muted">
                                            Total
                                        </span>
                                    </div>
                                    <div className="rounded-2xl bg-sky-50/80 p-2.5">
                                        <strong className="block font-display text-xl font-semibold text-[#0369a1] tabular-nums">
                                            {activeOrders.length}
                                        </strong>
                                        <span className="text-[0.68rem] font-semibold text-muted">
                                            Berjalan
                                        </span>
                                    </div>
                                    <div className="rounded-2xl bg-emerald-50/80 p-2.5">
                                        <strong className="block font-display text-xl font-semibold text-emerald-800 tabular-nums">
                                            {completedOrdersCount}
                                        </strong>
                                        <span className="text-[0.68rem] font-semibold text-muted">
                                            Selesai
                                        </span>
                                    </div>
                                </div>

                                {/* Info Kontak Tersimpan */}
                                <dl className="mt-4 space-y-2.5 text-xs">
                                    <div className="flex items-start gap-2.5">
                                        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0369a1]" aria-hidden="true" />
                                        <div>
                                            <dt className="font-bold text-ink">No. HP / WhatsApp</dt>
                                            <dd className="text-muted">
                                                {user.phone || 'Belum diisi'}
                                            </dd>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0369a1]" aria-hidden="true" />
                                        <div className="min-w-0">
                                            <dt className="font-bold text-ink">Alamat tersimpan</dt>
                                            <dd className="break-words text-muted">
                                                {user.address || 'Belum ada alamat default'}
                                            </dd>
                                        </div>
                                    </div>
                                </dl>

                                <div className="mt-6 grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setView('new')}
                                        className="btn-fresh-primary tactile-press min-h-11 rounded-xl px-3 py-2 text-xs font-bold"
                                    >
                                        Pesan Baru
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setView('history')}
                                        className="btn-fresh-secondary tactile-press min-h-11 rounded-xl px-3 py-2 text-xs font-bold"
                                    >
                                        Riwayat
                                    </button>
                                </div>

                                <div className="mt-4 border-t border-ink/10 pt-4">
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="tactile-press inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/85 px-4 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                                    >
                                        <LogOut className="h-4 w-4" aria-hidden="true" />
                                        <span>Keluar dari Akun</span>
                                    </button>
                                </div>
                            </aside>

                            {/* Kolom Kanan: Form Data Diri + Keamanan Kata Sandi */}
                            <div className="space-y-6">
                                {/* Kartu 1: Data Diri & Alamat Default */}
                                <form
                                    onSubmit={handleSaveProfile}
                                    className="glass-panel rounded-3xl p-6 sm:p-7"
                                >
                                    <div className="mb-5 flex items-center gap-2.5 border-b border-ink/10 pb-4">
                                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-100 text-[#0369a1]">
                                            <User className="h-5 w-5" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <h2 className="font-display text-lg font-semibold text-ink">
                                                Data Diri &amp; Alamat Default
                                            </h2>
                                            <p className="text-xs text-muted">
                                                Alamat default otomatis mengisi form jemput &amp; antar saat memesan.
                                            </p>
                                        </div>
                                    </div>

                                    {profileSuccess && (
                                        <div
                                            role="status"
                                            className="mb-5 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm font-semibold text-emerald-900"
                                        >
                                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                                            <span>{profileSuccess}</span>
                                        </div>
                                    )}

                                    {profileError && (
                                        <div
                                            role="alert"
                                            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm font-medium text-rose-800"
                                        >
                                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                                            <span>{profileError}</span>
                                        </div>
                                    )}

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="profile-name"
                                                className="mb-1.5 block text-xs font-bold text-ink"
                                            >
                                                Nama lengkap
                                            </label>
                                            <input
                                                id="profile-name"
                                                type="text"
                                                required
                                                maxLength={255}
                                                value={profileForm.name}
                                                onChange={(e) =>
                                                    setProfileForm((prev) => ({
                                                        ...prev,
                                                        name: e.target.value,
                                                    }))
                                                }
                                                className="min-h-12 w-full rounded-xl border border-ink/15 bg-white/90 px-3.5 py-2.5 text-sm text-ink focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="profile-phone"
                                                className="mb-1.5 block text-xs font-bold text-ink"
                                            >
                                                Nomor HP / WhatsApp
                                            </label>
                                            <input
                                                id="profile-phone"
                                                type="tel"
                                                maxLength={20}
                                                value={profileForm.phone}
                                                onChange={(e) =>
                                                    setProfileForm((prev) => ({
                                                        ...prev,
                                                        phone: e.target.value,
                                                    }))
                                                }
                                                placeholder="08xx-xxxx-xxxx"
                                                className="min-h-12 w-full rounded-xl border border-ink/15 bg-white/90 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label
                                                htmlFor="profile-email"
                                                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink"
                                            >
                                                <Mail className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                                                <span>Email akun (tetap)</span>
                                            </label>
                                            <input
                                                id="profile-email"
                                                type="email"
                                                value={user.email ?? ''}
                                                disabled
                                                className="min-h-11 w-full cursor-not-allowed rounded-xl border border-ink/10 bg-ink/5 px-3.5 py-2 text-sm text-muted"
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label
                                                htmlFor="profile-address"
                                                className="mb-1.5 block text-xs font-bold text-ink"
                                            >
                                                Alamat default (penjemputan &amp; pengantaran)
                                            </label>
                                            <textarea
                                                id="profile-address"
                                                rows={3}
                                                maxLength={1000}
                                                value={profileForm.address}
                                                onChange={(e) =>
                                                    setProfileForm((prev) => ({
                                                        ...prev,
                                                        address: e.target.value,
                                                    }))
                                                }
                                                placeholder="Jalan, nomor rumah, desa/kelurahan, dan patokan terdekat"
                                                className="w-full resize-y rounded-xl border border-ink/15 bg-white/90 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                            />
                                            <div className="flex flex-wrap items-center gap-2">
                                                <LocationButton
                                                    onLocated={(addr) =>
                                                        setProfileForm((prev) => ({
                                                            ...prev,
                                                            address: addr,
                                                        }))
                                                    }
                                                />
                                                {profileMapsUrl && (
                                                    <a
                                                        href={profileMapsUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/90 px-3 py-1.5 text-xs font-bold text-emerald-900 no-underline transition hover:bg-emerald-100"
                                                    >
                                                        <ExternalLink
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Cek Pin Google Maps</span>
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={profileSaving}
                                            className="btn-fresh-primary tactile-press inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0284c7] disabled:opacity-60"
                                        >
                                            {profileSaving ? (
                                                <Loader2
                                                    className="h-4 w-4 animate-spin"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <Save className="h-4 w-4" aria-hidden="true" />
                                            )}
                                            <span>
                                                {profileSaving
                                                    ? 'Menyimpan...'
                                                    : 'Simpan Perubahan Profil'}
                                            </span>
                                        </button>
                                    </div>
                                </form>

                                {/* Kartu 2: Ubah Kata Sandi */}
                                <form
                                    onSubmit={handleSavePassword}
                                    className="glass-panel rounded-3xl p-6 sm:p-7"
                                >
                                    <div className="mb-5 flex items-center justify-between gap-2 border-b border-ink/10 pb-4">
                                        <div className="flex items-center gap-2.5">
                                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100/90 text-amber-800">
                                                <KeyRound className="h-5 w-5" aria-hidden="true" />
                                            </span>
                                            <div>
                                                <h2 className="font-display text-lg font-semibold text-ink">
                                                    Keamanan Kata Sandi
                                                </h2>
                                                <p className="text-xs text-muted">
                                                    Gunakan minimal 8 karakter untuk menjaga keamanan akun Anda.
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowPasswords((prev) => !prev)}
                                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-ink/12 bg-white/80 px-3 py-1.5 text-xs font-bold text-muted hover:text-ink"
                                        >
                                            {showPasswords ? (
                                                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                                            ) : (
                                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                            )}
                                            <span>{showPasswords ? 'Sembunyikan' : 'Lihat'}</span>
                                        </button>
                                    </div>

                                    {passwordSuccess && (
                                        <div
                                            role="status"
                                            className="mb-5 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm font-semibold text-emerald-900"
                                        >
                                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                                            <span>{passwordSuccess}</span>
                                        </div>
                                    )}

                                    {passwordError && (
                                        <div
                                            role="alert"
                                            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm font-medium text-rose-800"
                                        >
                                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                                            <span>{passwordError}</span>
                                        </div>
                                    )}

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="sm:col-span-2">
                                            <label
                                                htmlFor="current-password"
                                                className="mb-1.5 block text-xs font-bold text-ink"
                                            >
                                                Kata sandi saat ini
                                            </label>
                                            <input
                                                id="current-password"
                                                type={showPasswords ? 'text' : 'password'}
                                                required
                                                autoComplete="current-password"
                                                value={passwordForm.current_password}
                                                onChange={(e) =>
                                                    setPasswordForm((prev) => ({
                                                        ...prev,
                                                        current_password: e.target.value,
                                                    }))
                                                }
                                                className="min-h-12 w-full rounded-xl border border-ink/15 bg-white/90 px-3.5 py-2.5 text-sm text-ink focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="new-password"
                                                className="mb-1.5 block text-xs font-bold text-ink"
                                            >
                                                Kata sandi baru
                                            </label>
                                            <input
                                                id="new-password"
                                                type={showPasswords ? 'text' : 'password'}
                                                required
                                                minLength={8}
                                                autoComplete="new-password"
                                                placeholder="Minimal 8 karakter"
                                                value={passwordForm.password}
                                                onChange={(e) =>
                                                    setPasswordForm((prev) => ({
                                                        ...prev,
                                                        password: e.target.value,
                                                    }))
                                                }
                                                className="min-h-12 w-full rounded-xl border border-ink/15 bg-white/90 px-3.5 py-2.5 text-sm text-ink focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="confirm-new-password"
                                                className="mb-1.5 block text-xs font-bold text-ink"
                                            >
                                                Ulangi kata sandi baru
                                            </label>
                                            <input
                                                id="confirm-new-password"
                                                type={showPasswords ? 'text' : 'password'}
                                                required
                                                minLength={8}
                                                autoComplete="new-password"
                                                placeholder="Ulangi kata sandi baru"
                                                value={passwordForm.password_confirmation}
                                                onChange={(e) =>
                                                    setPasswordForm((prev) => ({
                                                        ...prev,
                                                        password_confirmation: e.target.value,
                                                    }))
                                                }
                                                className="min-h-12 w-full rounded-xl border border-ink/15 bg-white/90 px-3.5 py-2.5 text-sm text-ink focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-6 flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={passwordSaving}
                                            className="btn-fresh-secondary tactile-press inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] disabled:opacity-60"
                                        >
                                            {passwordSaving && (
                                                <Loader2
                                                    className="h-4 w-4 animate-spin"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <span>
                                                {passwordSaving
                                                    ? 'Memperbarui...'
                                                    : 'Perbarui Kata Sandi'}
                                            </span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* ===== FLOATING GLASS BASKET DOCK (Desktop & Mobile) ===== */}
            {view === 'new' &&
                submitState !== 'success' &&
                selectedItems.length > 0 &&
                !isCheckoutOpen && (
                    <div className="fixed right-0 bottom-0 left-0 z-40 px-3 pb-4 sm:px-6 sm:pb-6">
                        <div className="glass-nav animate-dock-rise mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-2xl px-4 py-3 sm:rounded-full sm:px-6 sm:py-3.5">
                            <div className="flex min-w-0 items-center gap-3.5">
                                <span
                                    key={popKey}
                                    className="animate-tactile-pop flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-[#0369a1] sm:rounded-full"
                                >
                                    <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-bold text-muted">
                                        {selectedItems.length} layanan dipilih
                                        {pickupRequested ? ' · Jemput kurir' : ''}
                                        {deliveryMethod === 'courier' ? ' · Antar kurir' : ''}
                                    </p>
                                    <p className="font-display text-xl font-semibold text-[#0369a1] sm:text-2xl">
                                        <RollingPrice value={total} />
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsCheckoutOpen(true)}
                                className="btn-fresh-primary tactile-press inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] sm:rounded-full sm:px-6"
                            >
                                <span>Lanjut Konfirmasi</span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                )}

            {/* ===== SLIDE-OVER FROSTED GLASS CHECKOUT DRAWER (Opacity 0.90) ===== */}
            {isCheckoutOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="checkout-drawer-title"
                >
                    <div
                        className="animate-fade-backdrop fixed inset-0 bg-[#0d2233]/40 backdrop-blur-xs"
                        onClick={() => setIsCheckoutOpen(false)}
                        aria-hidden="true"
                    />

                    <form
                        onSubmit={handleSubmitOrder}
                        className="glass-drawer animate-drawer-sheet relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl md:h-full md:max-h-none md:max-w-lg md:rounded-t-none md:rounded-l-3xl"
                    >
                        {/* Drawer Header */}
                        <div className="flex items-center justify-between gap-4 border-b border-ink/10 bg-sky-50/70 px-6 py-4">
                            <div>
                                <p className="text-[0.7rem] font-bold tracking-wider uppercase text-[#0369a1]">
                                    Konfirmasi Pesanan
                                </p>
                                <h2
                                    id="checkout-drawer-title"
                                    className="font-display text-xl font-semibold text-ink"
                                >
                                    Keranjang Laundry ({selectedItems.length})
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsCheckoutOpen(false)}
                                aria-label="Tutup panel konfirmasi"
                                className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink/15 bg-white/85 text-ink transition hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>

                        {/* Drawer Scrollable Body */}
                        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                            {/* 1. Rincian Layanan */}
                            <section>
                                <h3 className="mb-3 text-xs font-bold tracking-wider uppercase text-muted">
                                    1. Rincian Layanan
                                </h3>
                                <ul className="space-y-2.5">
                                    {selectedItems.map((item) => {
                                        const service = bookableServices.find(
                                            (s) => s.id === item.serviceId,
                                        );
                                        if (!service) return null;
                                        const cfg = getQuantityConfig(service);
                                        const qty = Number(item.quantity) || 0;

                                        return (
                                            <li
                                                key={item.serviceId}
                                                className="rounded-2xl border border-ink/10 bg-white/85 p-3.5"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <p className="text-sm font-bold text-ink">
                                                            {service.name}
                                                        </p>
                                                        <p className="text-xs text-muted">
                                                            {formatPrice(service.price)} /{' '}
                                                            {service.unit}
                                                        </p>
                                                    </div>
                                                    <strong className="text-sm tabular-nums text-[#0369a1]">
                                                        {formatPrice(service.price * qty)}
                                                    </strong>
                                                </div>

                                                <div className="mt-3 flex items-center justify-between gap-2">
                                                    <div className="inline-flex items-center overflow-hidden rounded-xl border border-ink/15 bg-white">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                stepQuantity(
                                                                    service.id,
                                                                    -cfg.step,
                                                                    cfg.min,
                                                                )
                                                            }
                                                            aria-label={`Kurangi ${service.name}`}
                                                            className="flex h-10 w-10 items-center justify-center border-r border-ink/10 text-ink hover:bg-sky-50"
                                                        >
                                                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                                        </button>
                                                        <span className="min-w-14 px-2 text-center text-xs font-bold tabular-nums text-ink">
                                                            {item.quantity} {cfg.unit}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                stepQuantity(
                                                                    service.id,
                                                                    cfg.step,
                                                                    cfg.min,
                                                                )
                                                            }
                                                            aria-label={`Tambah ${service.name}`}
                                                            className="flex h-10 w-10 items-center justify-center border-l border-ink/10 text-ink hover:bg-sky-50"
                                                        >
                                                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                                        </button>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeService(service.id, service.name)
                                                        }
                                                        className="inline-flex min-h-10 items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                        <span>Hapus</span>
                                                    </button>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>

                            {/* 2. Pilih Outlet Visual */}
                            {activeOutlets.length > 0 && (
                                <section>
                                    <h3 className="mb-2.5 text-xs font-bold tracking-wider uppercase text-muted">
                                        2. Outlet Tujuan
                                    </h3>
                                    <div
                                        className="grid gap-2.5 sm:grid-cols-2"
                                        role="radiogroup"
                                        aria-label="Outlet tujuan"
                                    >
                                        {activeOutlets.map((o) => {
                                            const isChosen = outlet === o.name;
                                            return (
                                                <button
                                                    key={o.id}
                                                    type="button"
                                                    role="radio"
                                                    aria-checked={isChosen}
                                                    onClick={() => {
                                                        setOutlet(o.name);
                                                        if (submitError) setSubmitError('');
                                                    }}
                                                    className={`tactile-press flex items-start justify-between gap-2 rounded-2xl border p-3.5 text-left transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                                                        isChosen
                                                            ? 'border-[#0284c7] bg-sky-50/95 ring-1 ring-sky-300'
                                                            : 'border-ink/12 bg-white/85 hover:border-sky-300'
                                                    }`}
                                                >
                                                    <div className="min-w-0">
                                                        <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                                                            <MapPin
                                                                className="h-3.5 w-3.5 shrink-0 text-[#0369a1]"
                                                                aria-hidden="true"
                                                            />
                                                            <span className="truncate">
                                                                {o.name}
                                                            </span>
                                                        </p>
                                                        {o.opening_time && o.closing_time && (
                                                            <p className="mt-1 text-[0.7rem] text-muted">
                                                                {o.opening_time} - {o.closing_time}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <span
                                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                                            isChosen
                                                                ? 'border-[#0284c7] bg-[#0284c7] text-white'
                                                                : 'border-ink/20 bg-white'
                                                        }`}
                                                    >
                                                        {isChosen && (
                                                            <Check
                                                                className="h-3 w-3"
                                                                strokeWidth={3}
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </section>
                            )}

                            {/* 3. Cara Cucian Masuk (Intake Workflow dari origin/main) */}
                            <section className="space-y-3 rounded-2xl border border-ink/10 bg-white/75 p-4">
                                <label
                                    htmlFor="order-intake-method"
                                    className="block text-xs font-bold text-ink"
                                >
                                    3. Cara cucian masuk ke outlet
                                </label>
                                <select
                                    id="order-intake-method"
                                    className="min-h-11 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                    value={pickupRequested ? 'courier' : 'outlet'}
                                    onChange={(event) => {
                                        const courierPickup = event.target.value === 'courier';
                                        setPickupRequested(courierPickup);
                                        if (!courierPickup) {
                                            setPickupAddress('');
                                            setPickupScheduledAt('');
                                        }
                                    }}
                                >
                                    <option value="outlet">Saya antar cucian ke outlet</option>
                                    <option value="courier" disabled={!pickupService}>
                                        Jemput oleh kurir{' '}
                                        {pickupService
                                            ? `(+${formatPrice(pickupService.price)})`
                                            : ''}
                                    </option>
                                </select>
                                <p className="text-[0.72rem] text-muted">
                                    {pickupRequested && pickupService
                                        ? `Biaya penjemputan ${formatPrice(pickupService.price)}.`
                                        : 'Antar langsung ke outlet tujuan yang Anda pilih di atas.'}
                                </p>

                                {pickupRequested && (
                                    <div className="space-y-3 border-t border-ink/10 pt-3">
                                        <div>
                                            <label className="block text-xs font-bold text-ink">
                                                Alamat penjemputan kurir
                                                <textarea
                                                    required
                                                    minLength={8}
                                                    maxLength={1000}
                                                    rows={3}
                                                    value={pickupAddress}
                                                    onChange={(event) =>
                                                        setPickupAddress(event.target.value)
                                                    }
                                                    placeholder="Jalan, nomor rumah, desa, dan patokan terdekat"
                                                    className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                                />
                                            </label>
                                            <LocationButton
                                                onLocated={setPickupAddress}
                                                savedAddress={user.address ?? ''}
                                            />
                                        </div>
                                        <label className="block text-xs font-bold text-ink">
                                            Jadwal penjemputan (WIB, opsional)
                                            <input
                                                type="datetime-local"
                                                value={pickupScheduledAt}
                                                onChange={(event) =>
                                                    setPickupScheduledAt(event.target.value)
                                                }
                                                className="mt-1.5 min-h-11 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                            />
                                        </label>
                                    </div>
                                )}
                            </section>

                            {/* 4. Pengantaran & Pembayaran (DeliveryFields dari origin/main) */}
                            <section className="rounded-2xl border border-ink/10 bg-white/75 p-4">
                                <p className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#0369a1]">
                                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>4. Pengantaran &amp; Pembayaran</span>
                                </p>
                                <DeliveryFields
                                    method={deliveryMethod}
                                    setMethod={setDeliveryMethod}
                                    address={deliveryAddress}
                                    setAddress={setDeliveryAddress}
                                    preference={paymentPreference}
                                    setPreference={setPaymentPreference}
                                    fee={courierDeliveryFee}
                                    savedAddress={user.address ?? ''}
                                />
                            </section>

                            {/* 5. Catatan & Quick Chips */}
                            <section>
                                <label
                                    htmlFor="drawer-order-notes"
                                    className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-muted"
                                >
                                    5. Catatan Khusus (Opsional)
                                </label>
                                <textarea
                                    id="drawer-order-notes"
                                    rows={2}
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Instruksi khusus, alergi deterjen, dll."
                                    className="w-full resize-y rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                />
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {QUICK_NOTES.map((chip) => {
                                        const active = notes.includes(chip);
                                        return (
                                            <button
                                                key={chip}
                                                type="button"
                                                onClick={() => toggleQuickNote(chip)}
                                                className={`rounded-full border px-2.5 py-1 text-[0.72rem] font-semibold transition ${
                                                    active
                                                        ? 'border-[#0284c7] bg-sky-100 text-[#0369a1]'
                                                        : 'border-ink/12 bg-white text-muted hover:text-ink'
                                                }`}
                                            >
                                                {active ? '✓ ' : '+ '}
                                                {chip}
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>

                            {submitError && (
                                <div
                                    role="alert"
                                    className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                                >
                                    <AlertCircle
                                        className="mt-0.5 h-4 w-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span>{submitError}</span>
                                </div>
                            )}
                        </div>

                        {/* Drawer Sticky Footer (Solid Primary CTA) */}
                        <div className="border-t border-ink/10 bg-white/95 px-6 py-4">
                            {(pickupRequested || deliveryMethod === 'courier') && (
                                <div className="mb-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.72rem] text-muted">
                                    {pickupRequested && pickupService && (
                                        <span>Jemput: +{formatPrice(pickupService.price)}</span>
                                    )}
                                    {deliveryMethod === 'courier' && (
                                        <span>Antar: +{formatPrice(courierDeliveryFee)}</span>
                                    )}
                                </div>
                            )}

                            <div className="mb-3 flex items-end justify-between gap-2">
                                <div>
                                    <p className="text-xs font-bold text-muted">Estimasi total</p>
                                    <p className="text-[0.7rem] text-muted">
                                        *Final dikonfirmasi kasir saat penimbangan
                                    </p>
                                </div>
                                <strong className="font-display text-2xl font-semibold text-[#0369a1]">
                                    <RollingPrice value={total} />
                                </strong>
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    selectedItems.length === 0 || submitState === 'loading'
                                }
                                className="btn-fresh-primary tactile-press inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0284c7] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {submitState === 'loading' && (
                                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                )}
                                <span>
                                    {submitState === 'loading'
                                        ? 'Mengirim pesanan...'
                                        : 'Kirim Pesanan Sekarang'}
                                </span>
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default OrderPage;
