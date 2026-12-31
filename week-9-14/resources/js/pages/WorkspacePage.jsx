import { useEffect, useRef, useState } from 'react';
import { BarChart3, ClipboardList, LayoutDashboard, Layers, LogOut, MapPin, Menu, Store, Users, X } from 'lucide-react';
import { formatPrice } from '../lib/money.js';
import { csrfToken, formatWorkspaceDate, jakartaToday, paymentLabels, requestJson, workspaceUrl } from '../lib/workspace.js';
import {
    EmptyState, OrderDetail, PaymentBadge, PaymentDialog, ReceiptDialog, StatsCard, StatusBadge, WorkspaceDialog,
} from '../components/workspace/WorkspaceComponents.jsx';

const adminNavigation = [
    ['dashboard', 'Ringkasan', LayoutDashboard], ['orders', 'Pesanan', ClipboardList],
    ['services', 'Layanan', Layers], ['outlets', 'Outlet', MapPin],
    ['staff', 'Staf', Users], ['reports', 'Laporan', BarChart3],
];
const cashierNavigation = adminNavigation.filter(([key]) => ['dashboard', 'orders', 'reports'].includes(key));

function Sidebar({ data }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const cashier = data.workspace === 'cashier';
    const link = (tab) => workspaceUrl(data.urls.workspace, { workspace: data.workspace, tab, outlet: data.outlet });
    return (
        <aside className="ws-sidebar">
            <div className="ws-sidebar__head">
                <a className="ws-brand" href={link('dashboard')}>
                    <img src={data.logoUrl} alt="" width="42" height="42" />
                    <span><strong>PJ Laundry</strong><small>{cashier ? 'Operasional outlet' : 'Panel admin'}</small></span>
                </a>
                <button
                    type="button"
                    className="ws-sidebar__toggle"
                    aria-expanded={menuOpen}
                    aria-controls="ws-sidebar-menu"
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
                    <span>{menuOpen ? 'Tutup' : 'Menu'}</span>
                </button>
            </div>
            <div id="ws-sidebar-menu" className={`ws-sidebar__menu${menuOpen ? ' is-open' : ''}`}>
                <nav className="ws-nav" aria-label="Navigasi dashboard">
                    {(cashier ? cashierNavigation : adminNavigation).map(([key, label, Icon]) => (
                        <a key={key} href={link(key)} className={data.tab === key ? 'is-active' : ''} aria-current={data.tab === key ? 'page' : undefined}>
                            <Icon size={19} aria-hidden="true" /> {label}
                        </a>
                    ))}
                </nav>
                <div className="ws-sidebar__bottom">
                    {data.isAdmin && <a href={workspaceUrl(data.urls.workspace, { workspace: cashier ? 'admin' : 'cashier', tab: 'dashboard' })}>
                        <Store size={17} /> {cashier ? 'Kembali ke admin' : 'Operasional outlet'}
                    </a>}
                    <a href={data.urls.home}>Lihat situs</a>
                    <form method="POST" action={data.urls.logout}>
                        <input type="hidden" name="_token" value={csrfToken()} />
                        <button type="submit"><LogOut size={17} /> Keluar</button>
                    </form>
                </div>
            </div>
        </aside>
    );
}

function OutletSelect({ data, value, defaultValue, onChange, allowAll = true, name }) {
    return (
        <select name={name} value={value} defaultValue={defaultValue} onChange={onChange}>
            {allowAll && <option value="">Semua outlet</option>}
            {data.outlets.filter((outlet) => data.workspace !== 'cashier' || outlet.is_active).map((outlet) => (
                <option key={outlet.id} value={outlet.name}>{outlet.name}{outlet.is_active ? '' : ' (tutup)'}</option>
            ))}
        </select>
    );
}

function OutletSwitcher({ data }) {
    return (
        <form className="ws-outlet-switch" method="GET" action={data.urls.workspace}>
            <input type="hidden" name="workspace" value={data.workspace} />
            <input type="hidden" name="tab" value={data.tab} />
            <label>Outlet
                <OutletSelect data={data} name="outlet" value={data.outlet} allowAll={data.workspace !== 'cashier'} onChange={(event) => event.target.form.requestSubmit()} />
            </label>
        </form>
    );
}

function WalkInDialog({ data, onClose }) {
    const services = data.walkInServices;
    const outlets = data.outlets.filter((outlet) => outlet.is_active);
    const [outlet, setOutlet] = useState(data.outlet || outlets[0]?.name || '');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [notes, setNotes] = useState('');
    const [payment, setPayment] = useState('cash');
    const [search, setSearch] = useState('');
    const [items, setItems] = useState([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const searchRef = useRef(null);
    const quantityRefs = useRef({});
    const nameRef = useRef(null);
    const quickServices = services.filter((service) => service.quantityType === 'weight').slice(0, 4);
    const matches = services.filter((service) => {
        const query = search.trim().toLowerCase();
        return query && [service.name, service.unit].some((value) => value?.toLowerCase().includes(query));
    });
    const total = items.reduce((sum, item) => sum + Math.round((services.find((service) => service.key === item.service_key)?.price ?? 0) * Number(item.quantity || 0)), 0);

    useEffect(() => {
        const frame = requestAnimationFrame(() => nameRef.current?.focus());
        return () => cancelAnimationFrame(frame);
    }, []);

    function addService(key) {
        setItems((current) => current.some((item) => item.service_key === key)
            ? current : [...current, { service_key: key, quantity: '1' }]);
        setSearch('');
        requestAnimationFrame(() => {
            quantityRefs.current[key]?.focus();
            quantityRefs.current[key]?.select();
        });
    }

    function changeQuantity(key, quantity) {
        setItems((current) => current.map((item) => item.service_key === key ? { ...item, quantity } : item));
    }

    function adjustQuantity(item, fractional, direction) {
        const minimum = fractional ? 0.1 : 1;
        const step = fractional ? 0.5 : 1;
        const next = Math.min(10000, Math.max(minimum, Math.round((Number(item.quantity || 0) + direction * step) * 10) / 10));
        changeQuantity(item.service_key, String(next));
    }

    async function submit(event) {
        event.preventDefault();
        if (!items.length) {
            setError('Pilih minimal satu layanan.');
            searchRef.current?.focus();
            return;
        }
        setBusy(true);
        setError('');
        try {
            const result = await requestJson(data.walkInUrl, {
                method: 'POST', body: JSON.stringify({ customer_name: name.trim(), customer_phone: phone.trim() || null,
                    outlet, notes: notes.trim() || null, payment_preference: payment, items: items.map((item) => ({ ...item, quantity: Number(item.quantity) })) }),
            });
            window.location.assign(workspaceUrl(data.urls.workspace, { workspace: data.workspace, tab: 'orders', outlet, q: result.order_number }));
        } catch (failure) {
            setError(failure.message);
            setBusy(false);
        }
    }

    return <WorkspaceDialog title="Pesanan di outlet" onClose={onClose}>
        <form className="ws-form ws-walk-in-form" onSubmit={submit} onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault();
                event.currentTarget.requestSubmit();
            }
        }}>
            <label>Nama pelanggan<input ref={nameRef} required maxLength={255} value={name} placeholder="Nama pelanggan"
                onChange={(event) => setName(event.target.value)} onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey) {
                        event.preventDefault();
                        searchRef.current?.focus();
                    }
                }} /></label>
            {outlets.length > 1 ? <label>Outlet<select required value={outlet} onChange={(event) => setOutlet(event.target.value)}>
                {outlets.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
            </select></label> : <p className="ws-muted ws-walk-in-outlet">Outlet {outlet || 'belum tersedia'}</p>}
            <section className="ws-walk-in-section" aria-label="Pilih layanan">
                <label>Cari layanan<input ref={searchRef} type="search" value={search} placeholder="Ketik nama layanan"
                    onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey) {
                            event.preventDefault();
                            if (matches[0]) addService(matches[0].key);
                        }
                    }} /></label>
                {search.trim() ? <div className="ws-walk-in-options">
                    {matches.length ? matches.map((service) => <button key={service.key} type="button" className="ws-service-choice"
                        onClick={() => addService(service.key)}>{service.name} <small>{formatPrice(service.price)}/{service.unit}</small></button>)
                        : <p className="ws-muted">Layanan tidak ditemukan.</p>}
                </div> : <div className="ws-walk-in-options">
                    {quickServices.map((service) => <button key={service.key} type="button" className="ws-service-choice"
                        aria-pressed={items.some((item) => item.service_key === service.key)} onClick={() => addService(service.key)}>
                        {service.name} <small>{formatPrice(service.price)}/{service.unit}</small>
                    </button>)}
                    <select aria-label="Pilih layanan lain" value="" onChange={(event) => addService(event.target.value)}>
                        <option value="" disabled>Semua layanan</option>
                        {services.map((service) => <option key={service.key} value={service.key}>{service.name} · {formatPrice(service.price)}/{service.unit}</option>)}
                    </select>
                </div>}
            </section>
            <section className="ws-walk-in-section" aria-label="Layanan terpilih">
                <strong>Layanan terpilih</strong>
                {!items.length && <p className="ws-muted">Pilih layanan untuk mulai mengisi jumlah.</p>}
                {items.map((item) => {
                    const service = services.find((entry) => entry.key === item.service_key);
                    const fractional = ['weight', 'area'].includes(service?.quantityType);
                    return <div className="ws-walk-in-line" key={item.service_key}>
                        <div className="ws-walk-in-line__head"><strong>{service?.name}</strong>
                            <button type="button" className="ws-text-link" onClick={() => setItems((current) => current.filter((line) => line.service_key !== item.service_key))}>Hapus</button></div>
                        <div className="ws-walk-in-line__body">
                            <label>Jumlah ({service?.unit})<span className="ws-quantity">
                                <button type="button" aria-label="Kurangi jumlah" onClick={() => adjustQuantity(item, fractional, -1)}>−</button>
                                <input ref={(node) => { quantityRefs.current[item.service_key] = node; }} required type="number"
                                    min={fractional ? '0.1' : '1'} step={fractional ? '0.1' : '1'} max="10000" value={item.quantity}
                                    onChange={(event) => changeQuantity(item.service_key, event.target.value)} onKeyDown={(event) => {
                                        if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey) {
                                            event.preventDefault();
                                            searchRef.current?.focus();
                                        }
                                    }} />
                                <button type="button" aria-label="Tambah jumlah" onClick={() => adjustQuantity(item, fractional, 1)}>+</button>
                            </span></label>
                            <strong>{formatPrice(Math.round((service?.price ?? 0) * Number(item.quantity || 0)))}</strong>
                        </div>
                    </div>;
                })}
            </section>
            <section className="ws-walk-in-section" aria-label="Preferensi pembayaran">
                <strong>Preferensi pembayaran</strong>
                <div className="ws-walk-in-options">
                    {Object.entries(paymentLabels).map(([value, label]) => <button key={value} type="button" className="ws-service-choice"
                        aria-pressed={payment === value} onClick={() => setPayment(value)}>{label}</button>)}
                </div>
            </section>
            <details className="ws-walk-in-extra"><summary>WhatsApp dan catatan (opsional)</summary>
                <label>Nomor WhatsApp<input type="tel" maxLength={30} value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
                <label>Catatan<textarea maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
            </details>
            <div className="ws-total"><span>Total hasil timbang</span><strong>{formatPrice(Number.isFinite(total) ? total : 0)}</strong></div>
            {error && <p className="ws-error" role="alert">{error}</p>}
            {(!services.length || !outlets.length) && <p className="ws-error">Layanan dan outlet aktif diperlukan untuk membuat pesanan.</p>}
            <div className="ws-actions"><button type="button" className="ws-button ws-button--secondary" onClick={onClose}>Batal</button>
                <button className="ws-button" disabled={busy || !services.length || !outlets.length || !items.length}>{busy ? 'Menyimpan…' : 'Simpan pesanan'}</button></div>
        </form>
    </WorkspaceDialog>;
}

function useSummary(data, date, outlet, revision) {
    const [state, setState] = useState({ loading: true, result: null, error: '' });
    useEffect(() => {
        let active = true;
        setState({ loading: true, result: null, error: '' });
        const url = workspaceUrl(data.urls.summary, { date, outlet });
        requestJson(url).then((result) => {
            if (active) setState({ loading: false, result, error: '' });
        }).catch((error) => {
            if (active) setState({ loading: false, result: null, error: error.message });
        });
        return () => { active = false; };
    }, [data.urls.summary, date, outlet, revision]);
    return state;
}

function SummaryCards({ data, revision }) {
    const summary = useSummary(data, jakartaToday(), data.outlet, revision);
    const activeOrders = ['pending', 'confirmed', 'processing', 'ready']
        .reduce((total, key) => total + Number(data.statusCounts[key] ?? 0), 0);
    if (data.workspace === 'cashier') {
        return <section className="ws-stats ws-cashier-summary" aria-label="Ringkasan hari ini">
            <StatsCard label="Pesanan aktif" value={activeOrders} detail="di outlet ini" />
            <StatsCard label="Pendapatan hari ini" value={summary.loading ? '…' : summary.result ? formatPrice(summary.result.total) : '—'}
                detail={summary.loading ? '' : (summary.result?.transaction_count ?? 0) + ' transaksi'} tone="green" />
            {summary.error && <p className="ws-error" role="alert">{summary.error}</p>}
        </section>;
    }
    return (
        <section className="ws-stats" aria-label="Ringkasan operasional">
            {data.workspace === 'admin' && <StatsCard label="Total pesanan" value={data.totalOrders} />}
            {data.workspace === 'admin' && <StatsCard label="Pesanan aktif" value={activeOrders} tone="peach" />}
            {data.workspace === 'admin' && <StatsCard label="Pesanan selesai" value={data.statusCounts.delivered ?? 0} tone="green" />}
            <StatsCard label="Menunggu konfirmasi" value={data.statusCounts.pending ?? 0} tone="peach" />
            <StatsCard label="Sedang diproses" value={data.statusCounts.processing ?? 0} />
            <StatsCard label="Siap diambil" value={data.statusCounts.ready ?? 0} tone="green" />
            <StatsCard label="Belum dibayar" value={data.unpaidCount} tone="yellow" />
            <StatsCard label="Transaksi hari ini" value={summary.loading ? '…' : summary.result?.transaction_count ?? '—'} />
            <StatsCard label="Pendapatan hari ini" value={summary.loading ? '…' : summary.result ? formatPrice(summary.result.total) : '—'} tone="green" />
            {summary.error && <p className="ws-error" role="alert">{summary.error}</p>}
        </section>
    );
}

function OrderFilters({ data }) {
    return (
        <form className="ws-filters" method="GET" action={data.urls.workspace}>
            <input type="hidden" name="workspace" value={data.workspace} />
            <input type="hidden" name="tab" value="orders" />
            <label>Cari pesanan<input name="q" type="search" defaultValue={data.search} placeholder="Nomor, nama, atau email" /></label>
            <label>Status<select name="filter" defaultValue={data.filter}>
                <option value="">Semua status</option>
                {Object.entries(data.statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select></label>
            <label>Pembayaran<select name="payment" defaultValue={data.paymentFilter}>
                <option value="">Semua</option><option value="paid">Lunas</option><option value="unpaid">Belum dibayar</option>
            </select></label>
            <label>Outlet<OutletSelect data={data} name="outlet" defaultValue={data.outlet} allowAll={data.workspace !== 'cashier'} /></label>
            <button className="ws-button" type="submit">Terapkan</button>
            <a className="ws-text-link" href={workspaceUrl(data.urls.workspace, { workspace: data.workspace, tab: 'orders', outlet: data.workspace === 'cashier' ? data.outlet : '' })}>Reset</a>
        </form>
    );
}

function OrdersList({ orders, onOpen, pagination, compact = false }) {
    if (!orders.length) return <EmptyState title="Belum ada pesanan">Pesanan yang sesuai akan muncul di sini.</EmptyState>;
    return (
        <>
            <div className="ws-order-table">
                <div className="ws-order-table__head" aria-hidden="true"><span>Pesanan</span><span>Pelanggan</span><span>Outlet</span><span>Total</span><span>Status</span><span>Pembayaran</span><span /></div>
                {(compact ? orders.slice(0, 5) : orders).map((order) => (
                    <article className="ws-order-row" key={order.id}>
                        <div><strong>{order.number}</strong><small>{formatWorkspaceDate(order.createdAt)}</small></div>
                        <div><span className="ws-mobile-label">Pelanggan</span>{order.customer ?? '—'}</div>
                        <div><span className="ws-mobile-label">Outlet</span>{order.outlet ?? '—'}</div>
                        <div><span className="ws-mobile-label">Total</span><strong>{formatPrice(order.total)}</strong></div>
                        <div><StatusBadge status={order.status} /></div>
                        <div>{order.refunded ? <span className="ws-badge">Dana dikembalikan</span> : <PaymentBadge paid={order.paid} />}</div>
                        <button className="ws-button ws-button--secondary" type="button" onClick={() => onOpen(order)}>Detail</button>
                    </article>
                ))}
            </div>
            {!compact && pagination.lastPage > 1 && <nav className="ws-pagination" aria-label="Halaman pesanan">
                {pagination.previous && <a href={pagination.previous}>Sebelumnya</a>}
                <span>Halaman {pagination.page} dari {pagination.lastPage}</span>
                {pagination.next && <a href={pagination.next}>Berikutnya</a>}
            </nav>}
        </>
    );
}

function ReportsPage({ data, revision }) {
    const [date, setDate] = useState(jakartaToday);
    const [outlet, setOutlet] = useState(data.outlet);
    const summary = useSummary(data, date, outlet, revision);
    return (
        <section className="ws-panel">
            <div className="ws-section-heading"><div><span className="ws-eyebrow">TRANSAKSI</span><h2>Laporan harian</h2></div></div>
            <div className="ws-filters">
                <label>Tanggal<input type="date" value={date} onChange={(event) => { if (event.target.value) setDate(event.target.value); }} required /></label>
                {data.workspace !== 'cashier' && <label>Outlet<OutletSelect data={data} value={outlet} onChange={(event) => setOutlet(event.target.value)} /></label>}
            </div>
            {summary.loading ? <p role="status">Memuat laporan…</p> : summary.error ? <p className="ws-error" role="alert">{summary.error}</p> : <>
                <div className="ws-stats ws-stats--report">
                    <StatsCard label="Jumlah transaksi" value={summary.result.transaction_count} />
                    <StatsCard label="Pendapatan bersih" value={formatPrice(summary.result.total)} tone="green" />
                    <StatsCard label="Pengembalian dana" value={formatPrice(summary.result.refund_total ?? 0)} />
                </div>
                <div className="ws-report-table"><table><thead><tr><th>Metode</th><th>Transaksi</th><th>Pendapatan bersih</th></tr></thead>
                    <tbody>{Object.entries(paymentLabels).map(([key, label]) => <tr key={key}>
                        <th scope="row">{label}</th><td>{summary.result.methods[key].transaction_count}</td><td>{formatPrice(summary.result.methods[key].total)}</td>
                    </tr>)}</tbody>
                </table></div>
                {data.workspace === 'admin' && !outlet && <OutletRevenue data={data} date={date} revision={revision} />}
            </>}
        </section>
    );
}

function OutletRevenue({ data, date, revision }) {
    const [state, setState] = useState({ rows: [], loading: true, error: '' });
    useEffect(() => {
        let active = true;
        setState({ rows: [], loading: true, error: '' });
        Promise.all(data.outlets.map(async (outlet) => {
            const result = await requestJson(workspaceUrl(data.urls.summary, { date, outlet: outlet.name }));
            return { name: outlet.name, count: result.transaction_count, total: result.total };
        })).then((rows) => {
            if (active) setState({ rows, loading: false, error: '' });
        }).catch((error) => {
            if (active) setState({ rows: [], loading: false, error: error.message });
        });
        return () => { active = false; };
    }, [data.outlets, data.urls.summary, date, revision]);
    return <section className="ws-revenue">
        <h3>Pendapatan per outlet</h3>
        {state.loading ? <p role="status">Memuat pendapatan outlet…</p> : state.error ? <p className="ws-error" role="alert">{state.error}</p> :
            <div className="ws-report-table"><table><thead><tr><th>Outlet</th><th>Transaksi</th><th>Pendapatan</th></tr></thead>
                <tbody>{state.rows.map((row) => <tr key={row.name}><th scope="row">{row.name}</th><td>{row.count}</td><td>{formatPrice(row.total)}</td></tr>)}</tbody>
            </table></div>}
    </section>;
}

function ServiceDialog({ service, data, restore, onClose }) {
    const fields = restore ? data.oldService : service;
    return (
        <WorkspaceDialog title={service ? 'Edit layanan' : 'Tambah layanan'} onClose={onClose}>
            <form className="ws-form" method="POST" action={service?.updateUrl ?? data.urls.serviceStore}>
                <input type="hidden" name="_token" value={csrfToken()} />
                <input type="hidden" name="workspace_return" value="services" />
                {service && <input type="hidden" name="service_id" value={service.id} />}
                {service && <input type="hidden" name="_method" value="PUT" />}
                {restore && data.errors.length > 0 && <p className="ws-error" role="alert">{data.errors[0]}</p>}
                <label>Nama layanan<input name="name" defaultValue={fields?.name ?? ''} maxLength="120" required /></label>
                <label>Kategori<input name="category" defaultValue={fields?.category ?? ''} maxLength="80" required /></label>
                <label>Deskripsi<textarea name="description" defaultValue={fields?.description ?? ''} maxLength="1000" required /></label>
                <div className="ws-form-row">
                    <label>Harga<input type="number" name="price" min="0" step="1" defaultValue={fields?.price ?? ''} required /></label>
                    <label>Satuan<input name="unit" defaultValue={fields?.unit ?? 'kg'} maxLength="20" required /></label>
                </div>
                <div className="ws-form-row">
                    <label>Jenis kuantitas<select name="quantity_type" defaultValue={fields?.quantity_type ?? 'weight'}>
                        {Object.entries({ weight: 'Berat', piece: 'Potong', pair: 'Pasang', area: 'Luas' }).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        {service && !['weight', 'piece', 'pair', 'area'].includes(service.quantity_type) && <option value={service.quantity_type}>{service.quantity_type}</option>}
                    </select></label>
                    <label>Estimasi<input name="estimate" defaultValue={fields?.estimate ?? ''} maxLength="50" required /></label>
                </div>
                <label className="ws-check"><input type="checkbox" name="calculatable" value="1" defaultChecked={fields?.calculatable ?? true} /> Tersedia di kalkulator</label>
                <label className="ws-check"><input type="checkbox" name="is_active" value="1" defaultChecked={fields?.is_active ?? true} /> Layanan aktif</label>
                <button className="ws-button" type="submit">Simpan layanan</button>
            </form>
        </WorkspaceDialog>
    );
}

function ServicesPage({ data, onEdit }) {
    return <section className="ws-panel">
        <div className="ws-section-heading"><h2>Daftar layanan</h2><button className="ws-button" onClick={() => onEdit(null)}>Tambah layanan</button></div>
        {!data.services.length ? <EmptyState title="Belum ada layanan" /> : <div className="ws-service-list">
            {data.services.map((service) => <article key={service.id}>
                <div><strong>{service.name}</strong><small>{service.category} · {service.estimate}</small><p>{service.description}</p></div>
                <div><strong>{formatPrice(service.price)} / {service.unit}</strong><small>{service.is_active ? 'Aktif' : 'Nonaktif'}</small></div>
                <div className="ws-actions">
                    <button className="ws-button ws-button--secondary" onClick={() => onEdit(service)}>Edit</button>
                    <form method="POST" action={service.deleteUrl} onSubmit={(event) => { if (!window.confirm('Hapus layanan ini?')) event.preventDefault(); }}>
                        <input type="hidden" name="_token" value={csrfToken()} /><input type="hidden" name="_method" value="DELETE" />
                        <input type="hidden" name="workspace_return" value="services" />
                        <button className="ws-button ws-button--danger" type="submit">Hapus</button>
                    </form>
                </div>
            </article>)}
        </div>}
    </section>;
}

function OutletsPage({ data }) {
    return <section className="ws-panel"><h2>Informasi outlet</h2><p className="ws-muted">Data outlet berasal dari konfigurasi PJ Laundry.</p>
        <div className="ws-outlets">{data.outlets.map((outlet) => <article key={outlet.id}>
            <span className={`ws-badge ws-badge--${outlet.is_active ? 'paid' : 'cancelled'}`}>{outlet.is_active ? 'Beroperasi' : 'Tutup sementara'}</span>
            <h3>{outlet.name}</h3><p>{outlet.address}</p><p>{outlet.phone}</p>
            <small>{outlet.opening_time}–{outlet.closing_time} · {outlet.capacity_kg} kg/hari</small>
        </article>)}</div>
    </section>;
}

function StaffDialog({ data, staff, onClose }) {
    const [role, setRole] = useState(staff?.role ?? 'cashier');
    return <WorkspaceDialog title={staff ? 'Edit akun staf' : 'Tambah staf'} onClose={onClose}>
        <form className="ws-form" method="POST" action={staff?.updateUrl ?? data.urls.staffStore}>
            <input type="hidden" name="_token" value={csrfToken()} />
            {staff && <input type="hidden" name="_method" value="PATCH" />}
            <label>Nama<input name="name" required maxLength={255} defaultValue={staff?.name ?? ''} /></label>
            <label>Email<input name="email" type="email" required maxLength={255} defaultValue={staff?.email ?? ''} /></label>
            <label>Nomor telepon<input name="phone" type="tel" maxLength={30} defaultValue={staff?.phone ?? ''} /></label>
            <label>Peran<select name="role" required value={role} onChange={(event) => setRole(event.target.value)}>
                <option value="cashier">Kasir</option><option value="admin">Admin</option>
            </select></label>
            {role === 'cashier' && <label>Outlet penugasan<select name="outlet" required defaultValue={staff?.outlet ?? ''}>
                <option value="" disabled>Pilih outlet</option>
                {data.outlets.filter((outlet) => outlet.is_active).map((outlet) => <option key={outlet.id} value={outlet.name}>{outlet.name}</option>)}
            </select></label>}
            <label>{staff ? 'Kata sandi baru (kosongkan jika tidak diganti)' : 'Kata sandi sementara'}
                <input name="password" type="password" minLength={8} maxLength={255} required={!staff} autoComplete="new-password" />
            </label>
            <input type="hidden" name="is_active" value="0" />
            <label className="ws-check"><input type="checkbox" name="is_active" value="1" defaultChecked={staff?.isActive ?? true} /> Akun aktif</label>
            <div className="ws-actions"><button type="button" className="ws-button ws-button--secondary" onClick={onClose}>Batal</button>
                <button className="ws-button">Simpan akun</button></div>
        </form>
    </WorkspaceDialog>;
}

function StaffPage({ data, onEdit }) {
    const staff = data.staff ?? [];
    return <section className="ws-panel">
        <div className="ws-section-heading"><div><span className="ws-eyebrow">AKUN INTERNAL</span><h2>Admin dan kasir</h2></div>
            <button className="ws-button" type="button" onClick={() => onEdit(null)}>Tambah staf</button></div>
        <p className="ws-muted">Kasir hanya melihat pesanan dan laporan outlet yang ditugaskan. Akun nonaktif tidak dapat masuk.</p>
        {!staff.length ? <EmptyState title="Belum ada akun staf" /> : <div className="ws-staff-list">
            {staff.map((member) => <article key={member.id}>
                <div><strong>{member.name}</strong><small>{member.email}{member.phone ? ' · ' + member.phone : ''}</small></div>
                <div><span className={'ws-badge ws-badge--' + (member.isActive ? 'paid' : 'cancelled')}>{member.isActive ? 'Aktif' : 'Nonaktif'}</span>
                    <small>{member.role === 'cashier' ? 'Kasir · ' + (member.outlet ?? 'Outlet belum ditetapkan') : 'Admin · Semua outlet'}</small></div>
                <div className="ws-actions"><button className="ws-button ws-button--secondary" type="button" onClick={() => onEdit(member)}>Edit</button>
                    {!member.isSelf && member.isActive && <form method="POST" action={member.deleteUrl} onSubmit={(event) => {
                        if (!window.confirm('Nonaktifkan akun ' + member.name + '?')) event.preventDefault();
                    }}>
                        <input type="hidden" name="_token" value={csrfToken()} /><input type="hidden" name="_method" value="DELETE" />
                        <button className="ws-button ws-button--secondary" type="submit">Nonaktifkan</button>
                    </form>}</div>
            </article>)}
        </div>}
    </section>;
}

export default function WorkspacePage({ data }) {
    const [orders, setOrders] = useState(data.orders);
    const [modal, setModal] = useState(() => data.oldService ? {
        type: 'service', restore: true, service: data.services.find((service) => String(service.id) === String(data.oldService.id)) ?? null,
    } : null);
    const [notice, setNotice] = useState(data.flash ?? '');
    const [error, setError] = useState('');
    const [revision, setRevision] = useState(0);
    const [editingStaff, setEditingStaff] = useState(undefined);
    const selectedOrder = modal?.order ? orders.find((order) => order.id === modal.order.id) ?? modal.order : null;
    const context = { workspace: data.workspace, tab: data.tab, outlet: data.outlet, filter: data.filter, payment: data.paymentFilter, q: data.search, page: data.pagination.page };
    const titles = { dashboard: data.workspace === 'cashier' ? 'Operasional outlet' : 'Ringkasan admin', orders: 'Pesanan pelanggan', services: 'Kelola layanan', outlets: 'Outlet', staff: 'Staf', reports: 'Laporan transaksi' };

    async function openReceipt(order) {
        setError('');
        try {
            const result = await requestJson(order.receiptUrl);
            setModal({ type: 'receipt', receipt: result.receipt });
        } catch (failure) {
            setError(failure.message);
            setModal(null);
        }
    }

    function paymentSaved(receipt) {
        setOrders((current) => current.map((order) => order.id === selectedOrder.id ? { ...order, paid: true } : order));
        setRevision((current) => current + 1);
        setNotice('Pembayaran berhasil dicatat.');
        setModal({ type: 'receipt', receipt });
    }

    return <div className="ws-shell">
        <Sidebar data={data} />
        <div className="ws-main">
            <header className="ws-header">
                <div><span className="ws-eyebrow">PJ LAUNDRY · {data.workspace === 'cashier' ? 'OUTLET' : 'ADMIN'}</span><h1>{titles[data.tab]}</h1></div>
                <div className="ws-header__meta">{data.isAdmin ? <OutletSwitcher data={data} /> : <span className="ws-outlet-label">{data.outlet}</span>}
                    <span className="ws-user">{data.userName}</span>
                    {['dashboard', 'orders'].includes(data.tab) && <button className="ws-button" type="button" onClick={() => setModal({ type: 'walk-in' })}>+ Pesanan di outlet</button>}
                </div>
            </header>
            {notice && <div className="ws-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Tutup pemberitahuan">×</button></div>}
            {(error || data.errors.length > 0) && <p className="ws-error" role="alert">{error || data.errors[0]}</p>}
            {data.tab === 'dashboard' && <>
                <SummaryCards data={data} revision={revision} />
                <section className="ws-panel">
                    <div className="ws-section-heading"><div><span className="ws-eyebrow">JALUR CEPAT</span><h2>Antrean kerja</h2></div></div>
                    <nav className="ws-queue-list" aria-label="Antrean kerja">{Object.entries(data.queues ?? {}).filter(([, queue]) => queue.count > 0).map(([key, queue]) =>
                        <a className="ws-queue-link" key={key} href={workspaceUrl(data.urls.workspace, {
                            workspace: data.workspace, tab: 'orders', outlet: data.outlet, queue: key,
                        })}><span>{queue.label}</span><strong>{queue.count}</strong><span aria-hidden="true">→</span></a>)}
                        {!Object.values(data.queues ?? {}).some((queue) => queue.count > 0) && <p className="ws-queue-empty">Tidak ada antrean yang perlu ditangani saat ini.</p>}
                    </nav>
                </section>
                <section className="ws-panel">
                    <div className="ws-section-heading"><div><span className="ws-eyebrow">ANTREAN</span><h2>Pesanan terbaru</h2></div>
                        <a className="ws-text-link" href={workspaceUrl(data.urls.workspace, { workspace: data.workspace, tab: 'orders', outlet: data.outlet })}>Semua pesanan</a>
                    </div>
                    <OrdersList orders={orders} compact onOpen={(order) => setModal({ type: 'detail', order })} />
                </section>
            </>}
            {data.tab === 'orders' && <section className="ws-panel">
                {data.queue && <p>Antrean · {data.queues[data.queue]?.label} <a className="ws-text-link"
                    href={workspaceUrl(data.urls.workspace, { workspace: data.workspace, tab: 'orders', outlet: data.outlet })}>Tampilkan semua</a></p>}
                <OrderFilters data={data} />
                <OrdersList orders={orders} pagination={data.pagination} onOpen={(order) => setModal({ type: 'detail', order })} />
            </section>}
            {data.tab === 'reports' && <ReportsPage data={data} revision={revision} />}
            {data.tab === 'services' && <ServicesPage data={data} onEdit={(service) => setModal({ type: 'service', service })} />}
            {data.tab === 'outlets' && <OutletsPage data={data} />}
            {data.tab === 'staff' && data.isAdmin && <StaffPage data={data} onEdit={setEditingStaff} />}
        </div>
        {modal?.type === 'detail' && <WorkspaceDialog key="detail" title={selectedOrder.number} onClose={() => setModal(null)}>
            <OrderDetail order={selectedOrder} statuses={data.statuses} context={context}
                onPayment={() => setModal({ type: 'payment', order: selectedOrder })}
                onTotalConfirmed={(result) => {
                    setOrders((current) => current.map((order) => order.id === selectedOrder.id ? {
                        ...order, items: result.items, total: result.total, totalConfirmed: true,
                    } : order));
                    setNotice(result.message);
                }}
                onDeliveryUpdate={(result) => {
                    setOrders((current) => current.map((order) => order.id === selectedOrder.id ? {
                        ...order, deliveryStatus: result.deliveryStatus, deliveryScheduledAt: result.deliveryScheduledAt, status: result.status,
                    } : order));
                    setNotice(result.message);
                    setRevision((current) => current + 1);
                }}
                onReceipt={() => openReceipt(selectedOrder)} />
        </WorkspaceDialog>}
        {modal?.type === 'payment' && <PaymentDialog key={selectedOrder.id} order={selectedOrder} onPaid={paymentSaved} onClose={() => setModal(null)} />}
        {modal?.type === 'receipt' && <ReceiptDialog receipt={modal.receipt} logoUrl={data.logoUrl} onClose={() => setModal(null)} />}
        {modal?.type === 'service' && <ServiceDialog service={modal.service} data={data} restore={modal.restore} onClose={() => setModal(null)} />}
        {modal?.type === 'walk-in' && <WalkInDialog data={data} onClose={() => setModal(null)} />}
        {data.tab === 'staff' && editingStaff !== undefined && <StaffDialog key={editingStaff?.id ?? 'create-staff'}
            data={data} staff={editingStaff} onClose={() => setEditingStaff(undefined)} />}
    </div>;
}
