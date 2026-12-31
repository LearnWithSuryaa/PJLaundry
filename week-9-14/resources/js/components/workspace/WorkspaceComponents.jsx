import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, ReceiptText } from 'lucide-react';
import { formatPrice } from '../../lib/money.js';
import { csrfToken, formatWorkspaceDate, paymentLabels, requestJson, statusLabels } from '../../lib/workspace.js';

const deliveryLabels = { not_required: 'Ambil di outlet', pending: 'Menunggu jadwal', scheduled: 'Terjadwal', in_transit: 'Dalam pengantaran', delivered: 'Diterima', cancelled: 'Dibatalkan' };
const pickupLabels = { not_required: 'Tidak diperlukan', pending: 'Menunggu jadwal', scheduled: 'Terjadwal', collected: 'Sudah dijemput', received: 'Diterima outlet', cancelled: 'Dibatalkan' };
const hasActiveTransport = (order) => ['scheduled', 'in_transit'].includes(order.deliveryStatus) || ['scheduled', 'collected'].includes(order.pickupStatus);
const eventLabels = { created: 'Pesanan dibuat', status_changed: 'Status diperbarui', total_confirmed: 'Total dikonfirmasi', payment_recorded: 'Pembayaran dicatat', pickup_changed: 'Penjemputan diperbarui', delivery_changed: 'Pengantaran diperbarui', refunded: 'Dana dikembalikan' };

function TotalConfirmation({ order, onUpdated }) {
    const [quantities, setQuantities] = useState(order.items.map((item) => String(item.quantity)));
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const result = await requestJson(order.totalUrl, {
                method: 'PATCH', body: JSON.stringify({ quantities: quantities.map(Number) }),
            });
            onUpdated(result);
        } catch (failure) {
            setError(failure.message);
        } finally {
            setBusy(false);
        }
    }

    if (order.paid || ['cancelled', 'delivered'].includes(order.status) || (order.status === 'ready' && order.totalConfirmed) || ['scheduled', 'in_transit', 'delivered'].includes(order.deliveryStatus)) return null;

    return <details className="ws-status-form" open={!order.totalConfirmed || undefined}>
        <summary>{order.totalConfirmed ? 'Total akhir terkonfirmasi' : 'Konfirmasi jumlah dan total akhir'}</summary>
        <form className="ws-form" onSubmit={submit}>
            {order.items.map((item, index) => <label key={index}>{item.name} · {formatPrice(item.price_per_unit)} / {item.unit}
                <input type="number" min="0.01" max="10000" step="any" required value={quantities[index]}
                    onChange={(event) => setQuantities((current) => current.map((value, i) => i === index ? event.target.value : value))} />
            </label>)}
            <p className="ws-muted">Sesuaikan jumlah sesuai hasil timbang atau hitung yang disepakati pelanggan.</p>
            {error && <p className="ws-error" role="alert">{error}</p>}
            <button className="ws-button" disabled={busy}>Konfirmasi total</button>
        </form>
    </details>;
}

function PickupProgress({ order }) {
    const [scheduledAt, setScheduledAt] = useState(order.pickupScheduleInput ?? '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const next = { pending: 'scheduled', scheduled: 'collected', collected: 'received' }[order.pickupStatus];
    const labels = { scheduled: 'Jadwalkan penjemputan', collected: 'Konfirmasi sudah dijemput', received: 'Konfirmasi diterima outlet' };

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await requestJson(order.pickupUrl, { method: 'PATCH', body: JSON.stringify({
                status: next, ...(next === 'scheduled' ? { scheduled_at: scheduledAt } : {}),
            }) });
            window.location.reload();
        } catch (failure) {
            setError(failure.message);
            setBusy(false);
        }
    }

    if (!order.pickup || !['pending', 'confirmed'].includes(order.status) || !next) return null;
    return <form className="ws-form" onSubmit={submit}>
        {next === 'scheduled' && <label>Jadwal jemput (WIB)<input type="datetime-local" required value={scheduledAt}
            onChange={(event) => setScheduledAt(event.target.value)} /></label>}
        {error && <p className="ws-error" role="alert">{error}</p>}
        <button className="ws-button" disabled={busy}>{labels[next]}</button>
    </form>;
}

function RefundOrder({ order }) {
    const [reason, setReason] = useState('');
    const [confirmed, setConfirmed] = useState(false);
    const [transportStopped, setTransportStopped] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        try {
            await requestJson(order.refundUrl, { method: 'POST', body: JSON.stringify({ reason, confirmed, transport_stopped: transportStopped }) });
            window.location.reload();
        } catch (failure) {
            setError(failure.message);
            setBusy(false);
        }
    }

    if (!order.paid || order.refunded || ['delivered', 'cancelled'].includes(order.status)) return null;
    return <details className="ws-walk-in-extra"><summary>Catat pengembalian dana penuh</summary>
        <form className="ws-form" onSubmit={submit}>
            <p className="ws-muted">Kembalikan {formatPrice(order.total)} melalui metode yang disepakati sebelum mencatatnya.</p>
            <label>Alasan<textarea required maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
            <label className="ws-check"><input type="checkbox" required checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
                Dana sudah dikembalikan</label>
            {hasActiveTransport(order) && <label className="ws-check"><input type="checkbox" required checked={transportStopped}
                onChange={(event) => setTransportStopped(event.target.checked)} /> Penjemputan atau pengantaran sudah dihentikan</label>}
            {error && <p className="ws-error" role="alert">{error}</p>}
            <button className="ws-button" disabled={busy}>Catat dan batalkan pesanan</button>
        </form>
    </details>;
}

function DeliveryProgress({ order, onUpdated }) {
    const [scheduledAt, setScheduledAt] = useState(order.deliveryScheduledAt ?? '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const next = { pending: 'scheduled', scheduled: 'in_transit', in_transit: 'delivered' }[order.deliveryStatus];
    const labels = { scheduled: 'Jadwalkan pengantaran', in_transit: 'Mulai pengantaran', delivered: 'Konfirmasi diterima' };

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const result = await requestJson(order.deliveryUrl, {
                method: 'PATCH', body: JSON.stringify({ status: next, ...(next === 'scheduled' ? { scheduled_at: scheduledAt } : {}) }),
            });
            onUpdated(result);
        } catch (failure) {
            setError(failure.message);
        } finally {
            setBusy(false);
        }
    }

    if (order.deliveryMethod !== 'courier' || order.status !== 'ready' || !next) return null;

    return <form className="ws-status-form" onSubmit={submit}>
        {next === 'scheduled' && !order.totalConfirmed && <p className="ws-muted">Konfirmasi total akhir sebelum menjadwalkan antar.</p>}
        {next === 'scheduled' && <label>Jadwal antar (WIB)
            <input type="datetime-local" required value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} />
        </label>}
        {next === 'delivered' && !order.paid && <p className="ws-muted">Catat pembayaran yang telah diterima sebelum menyelesaikan pengantaran.</p>}
        {error && <p className="ws-error" role="alert">{error}</p>}
        <button className="ws-button" disabled={busy || (next === 'scheduled' && !order.totalConfirmed) || (next === 'delivered' && !order.paid)}>{labels[next]}</button>
    </form>;
}

export function StatusBadge({ status }) {
    return <span className={`ws-badge ws-badge--${status}`}>{statusLabels[status] ?? status}</span>;
}

export function PaymentBadge({ paid }) {
    return <span className={`ws-badge ws-badge--${paid ? 'paid' : 'unpaid'}`}>{paid ? 'Lunas' : 'Belum dibayar'}</span>;
}

export function StatsCard({ label, value, detail, tone = 'blue' }) {
    return (
        <article className={`ws-stat ws-stat--${tone}`}>
            <span>{label}</span>
            <strong>{value}</strong>
            {detail && <small>{detail}</small>}
        </article>
    );
}

export function EmptyState({ title, children }) {
    return <div className="ws-empty"><strong>{title}</strong>{children && <p>{children}</p>}</div>;
}

export function WorkspaceDialog({ title, onClose, children }) {
    const ref = useRef(null);
    useEffect(() => {
        const dialog = ref.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);
    return (
        <dialog ref={ref} className="ws-dialog" aria-label={title} onCancel={(event) => { event.preventDefault(); onClose(); }}>
            <div className="ws-dialog__header">
                <h2>{title}</h2>
                <button type="button" className="ws-icon-button" onClick={onClose} aria-label="Tutup dialog"><X size={20} /></button>
            </div>
            {children}
        </dialog>
    );
}

export function OrderDetail({ order, statuses, context, onPayment, onReceipt, onDeliveryUpdate, onTotalConfirmed }) {
    const [status, setStatus] = useState(order.status);
    const nextStatus = { pending: 'confirmed', confirmed: 'processing', processing: 'ready', ready: 'delivered' }[order.status];
    return (
        <div className="ws-detail">
            <div className="ws-badges"><StatusBadge status={order.status} />{order.refunded ? <span className="ws-badge">Dana dikembalikan</span> : <PaymentBadge paid={order.paid} />}</div>
            <dl className="ws-detail-grid">
                <div><dt>Pelanggan</dt><dd>{order.customer ?? '—'}</dd></div>
                <div><dt>Sumber</dt><dd>{order.source === 'walk_in' ? 'Pesanan outlet' : 'Online'}</dd></div>
                <div><dt>Kontak</dt><dd>{order.email ?? '—'}{order.phone ? ` · ${order.phone}` : ''}</dd></div>
                <div><dt>Outlet</dt><dd>{order.outlet ?? '—'}</dd></div>
                <div><dt>Masuk</dt><dd>{formatWorkspaceDate(order.createdAt)}</dd></div>
                <div><dt>Cucian masuk ke outlet</dt><dd>{order.pickup ? 'Dijemput kurir' : 'Diantar sendiri'}</dd></div>
                {order.pickupAddress && <div><dt>Alamat jemput</dt><dd>{order.pickupAddress}</dd></div>}
                {order.pickupScheduledAt && <div><dt>Jadwal jemput</dt><dd>{order.pickupScheduledAt} WIB</dd></div>}
                {order.pickup && <div><dt>Status jemput</dt><dd>{pickupLabels[order.pickupStatus] ?? '—'}</dd></div>}
                {order.cancellationReason && <div><dt>Alasan pembatalan</dt><dd>{order.cancellationReason}</dd></div>}
                <div><dt>Pengantaran</dt><dd>{deliveryLabels[order.deliveryStatus] ?? 'Ambil di outlet'}</dd></div>
                {order.deliveryAddress && <div><dt>Alamat antar</dt><dd>{order.deliveryAddress}</dd></div>}
                {order.deliveryScheduledAt && <div><dt>Jadwal antar</dt><dd>{order.deliveryScheduledAt.replace('T', ' ')} WIB</dd></div>}
                <div><dt>Preferensi bayar</dt><dd>{paymentLabels[order.paymentPreference] ?? 'Tunai'}</dd></div>
                {order.notes && <div><dt>Catatan</dt><dd>{order.notes}</dd></div>}
            </dl>
            <ul className="ws-items">
                {order.items.map((item, index) => (
                    <li key={index}><span>{item.name}<small>{item.quantity} {item.unit} × {formatPrice(item.price_per_unit)}</small></span><strong>{formatPrice(item.subtotal)}</strong></li>
                ))}
            </ul>
            {order.deliveryFee > 0 && <div className="ws-total"><span>Biaya antar</span><strong>{formatPrice(order.deliveryFee)}</strong></div>}
            <div className="ws-total"><span>Total pesanan</span><strong>{formatPrice(order.total)}</strong></div>
            <TotalConfirmation key={`${order.id}-${order.totalConfirmed}`} order={order} onUpdated={onTotalConfirmed} />
            <PickupProgress order={order} />
            {nextStatus && <form method="POST" action={order.statusUrl} className="ws-status-form">
                <input type="hidden" name="_token" value={csrfToken()} />
                <input type="hidden" name="_method" value="PATCH" />
                {Object.entries(context).map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}
                <label>Perbarui status
                    <select name="status" value={status} onChange={(event) => setStatus(event.target.value)}>
                        {[order.status, nextStatus, ...(!order.paid ? ['cancelled'] : [])].map((value) => <option key={value} value={value}
                            disabled={value === 'confirmed' && order.pickup && order.pickupStatus !== 'received'
                                || value === 'processing' && !order.totalConfirmed
                                || value === 'delivered' && (!order.paid || order.deliveryMethod === 'courier')}>{statuses[value]}</option>)}
                    </select>
                </label>
                {status === 'cancelled' && <label>Alasan pembatalan<input name="reason" required maxLength={1000} /></label>}
                {status === 'cancelled' && hasActiveTransport(order) && <label className="ws-check">
                    <input name="transport_stopped" type="checkbox" value="1" required /> Penjemputan atau pengantaran sudah dihentikan
                </label>}
                <button className="ws-button" type="submit">Simpan status</button>
            </form>}
            <DeliveryProgress order={order} onUpdated={onDeliveryUpdate} />
            <div className="ws-actions">
                {order.paid
                    ? <button className="ws-button ws-button--secondary" type="button" onClick={onReceipt}><ReceiptText size={17} /> Lihat nota</button>
                    : order.status !== 'cancelled' && <button className="ws-button" type="button" disabled={!order.totalConfirmed} onClick={onPayment}>Catat pembayaran</button>}
            </div>
            <RefundOrder order={order} />
            {!!order.events?.length && <details className="ws-walk-in-extra"><summary>Riwayat transaksi</summary>
                <ul className="ws-items">{order.events.map((event, index) => <li key={index}><span>{eventLabels[event.type] ?? event.type}
                    <small>{event.actor ?? 'Sistem'} · {formatWorkspaceDate(event.createdAt)}</small>
                    {event.details?.reason && <small>{event.details.reason}</small>}</span></li>)}</ul>
            </details>}
        </div>
    );
}

export function PaymentDialog({ order, onPaid, onClose }) {
    const [method, setMethod] = useState(order.paymentPreference ?? 'cash');
    const [received, setReceived] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const amount = Number(received);
    const validCash = received !== '' && Number.isSafeInteger(amount) && amount >= order.total;
    const waitingForCourier = method === 'cash' && order.deliveryMethod === 'courier' && order.deliveryStatus !== 'in_transit';

    async function submit(event) {
        event.preventDefault();
        if (busy || waitingForCourier || (method === 'cash' && !validCash)) return;
        setBusy(true);
        setError('');
        try {
            const result = await requestJson(order.paymentUrl, {
                method: 'POST',
                body: JSON.stringify({ method, ...(method === 'cash' ? { amount_received: amount } : {}) }),
            });
            onPaid(result.receipt);
        } catch (failure) {
            setError(failure.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <WorkspaceDialog title="Catat pembayaran" onClose={onClose}>
            <form className="ws-form" onSubmit={submit}>
                <p className="ws-muted">{order.number} · {order.customer}</p>
                <label>Metode pembayaran
                    <select value={method} onChange={(event) => setMethod(event.target.value)}>
                        {Object.entries(paymentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                </label>
                <div className="ws-total"><span>Total pembayaran</span><strong>{formatPrice(order.total)}</strong></div>
                {waitingForCourier && <p className="ws-muted">Tunai kurir dicatat setelah pengantaran dimulai dan uang diterima.</p>}
                {method === 'cash' ? <>
                    <label>Uang diterima
                        <input type="number" min={order.total} step="1" value={received} onChange={(event) => setReceived(event.target.value)} required />
                    </label>
                    <div className="ws-total"><span>Kembalian</span><strong>{formatPrice(validCash ? amount - order.total : 0)}</strong></div>
                </> : <p className="ws-muted">Pastikan pembayaran {paymentLabels[method]} sudah diterima sebelum mencatat.</p>}
                {error && <p className="ws-error" role="alert">{error}</p>}
                <div className="ws-actions">
                    <button className="ws-button ws-button--secondary" type="button" onClick={onClose} disabled={busy}>Batal</button>
                    <button className="ws-button" type="submit" disabled={busy || waitingForCourier || (method === 'cash' && !validCash)}>{busy ? 'Menyimpan…' : 'Simpan pembayaran'}</button>
                </div>
            </form>
        </WorkspaceDialog>
    );
}

function ReceiptContent({ receipt, logoUrl }) {
    return (
        <article className="ws-receipt">
            <header><img src={logoUrl} alt="" width="44" height="44" /><div><h3>{receipt.business_name}</h3><p>Nota {receipt.receipt_number}</p></div></header>
            <dl className="ws-detail-grid">
                <div><dt>Pesanan</dt><dd>{receipt.order_number}</dd></div>
                {receipt.customer_name && <div><dt>Pelanggan</dt><dd>{receipt.customer_name}</dd></div>}
                <div><dt>Outlet</dt><dd>{receipt.outlet}</dd></div>
                <div><dt>Waktu</dt><dd>{formatWorkspaceDate(receipt.paid_at)}</dd></div>
                <div><dt>Metode</dt><dd>{paymentLabels[receipt.method]}</dd></div>
            </dl>
            <ul className="ws-items">
                {receipt.items.map((item, index) => <li key={index}><span>{item.name}<small>{item.quantity} {item.unit}</small></span><strong>{formatPrice(item.subtotal)}</strong></li>)}
                {receipt.additional_amount > 0 && <li><span>Biaya tambahan</span><strong>{formatPrice(receipt.additional_amount)}</strong></li>}
            </ul>
            <div className="ws-total"><span>Total</span><strong>{formatPrice(receipt.amount)}</strong></div>
            {receipt.method === 'cash' && <><p>Diterima {formatPrice(receipt.amount_received)}</p><p>Kembalian {formatPrice(receipt.change_amount)}</p></>}
        </article>
    );
}

export function ReceiptDialog({ receipt, logoUrl, onClose }) {
    return (
        <WorkspaceDialog title="Nota pembayaran" onClose={onClose}>
            <ReceiptContent receipt={receipt} logoUrl={logoUrl} />
            <div className="ws-actions"><button className="ws-button" type="button" onClick={() => window.print()}><Printer size={17} /> Cetak nota</button></div>
            {createPortal(<div id="workspace-print-receipt"><ReceiptContent receipt={receipt} logoUrl={logoUrl} /></div>, document.body)}
        </WorkspaceDialog>
    );
}
