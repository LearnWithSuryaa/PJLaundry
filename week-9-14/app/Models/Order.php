<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'order_number',
        'outlet',
        'items',
        'pickup_requested',
        'total_price',
        'status',
        'notes',
        'pickup_address', 'pickup_scheduled_at', 'delivery_method', 'delivery_address',
        'delivery_fee', 'delivery_scheduled_at', 'delivery_status', 'payment_preference',
        'total_confirmed_at',
        'order_source', 'walk_in_name', 'walk_in_phone',
        'pickup_status', 'pickup_collected_at', 'cancellation_reason',
    ];

    protected function casts(): array
    {
        return [
            'items' => 'array',
            'pickup_requested' => 'boolean',
            'total_price' => 'integer',
            'delivery_fee' => 'integer',
            'pickup_scheduled_at' => 'datetime',
            'delivery_scheduled_at' => 'datetime',
            'total_confirmed_at' => 'datetime',
            'pickup_collected_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    /** @param array<string, mixed> $details */
    public function recordEvent(string $type, array $details = [], ?int $actorId = null): void
    {
        DB::table('order_events')->insert([
            'order_id' => $this->id,
            'actor_id' => $actorId,
            'type' => $type,
            'details' => json_encode($details, JSON_THROW_ON_ERROR),
            'created_at' => now(),
        ]);
    }

    /**
     * @param  array<int, array{service_key: string, quantity: int|float|string}>  $requestedItems
     * @return array{items: array<int, array<string, mixed>>, subtotal: int}
     */
    public static function priceItems(array $requestedItems): array
    {
        $services = Service::query()
            ->whereIn('service_key', array_column($requestedItems, 'service_key'))
            ->where('is_active', true)
            ->get()->keyBy('service_key');
        $items = [];
        $subtotal = 0;

        foreach ($requestedItems as $requested) {
            $service = $services->get($requested['service_key']);
            if (! $service) {
                throw ValidationException::withMessages(['items' => 'Salah satu layanan tidak tersedia.']);
            }
            $quantity = (float) $requested['quantity'];
            if (! in_array($service->quantity_type, ['weight', 'area'], true) && floor($quantity) !== $quantity) {
                throw ValidationException::withMessages(['items' => 'Jumlah layanan satuan harus berupa bilangan bulat.']);
            }
            $amount = (int) round($service->price * $quantity);
            $items[] = [
                'service_key' => $service->service_key, 'name' => $service->name,
                'category' => $service->category, 'unit' => $service->unit,
                'quantity_type' => $service->quantity_type,
                'quantity' => $quantity, 'price_per_unit' => $service->price, 'subtotal' => $amount,
            ];
            $subtotal += $amount;
        }

        return ['items' => $items, 'subtotal' => $subtotal];
    }

    public function canChangeDelivery(): bool
    {
        $this->loadMissing('payment');

        return in_array($this->status, ['pending', 'confirmed', 'processing'], true)
            && in_array($this->delivery_status, ['not_required', 'pending'], true)
            && $this->payment === null;
    }

    /** @param array<string, mixed> $details */
    public function saveDeliveryPreference(array $details): void
    {
        DB::transaction(function () use ($details): void {
            $order = self::query()->lockForUpdate()->findOrFail($this->id);

            if (! $order->canChangeDelivery()) {
                throw ValidationException::withMessages(['delivery_method' => 'Pilihan pengantaran tidak dapat diubah setelah dijadwalkan atau dibayar.']);
            }

            $method = $details['delivery_method'];
            $fee = $method === 'courier'
                ? ($order->delivery_method === 'courier' ? $order->delivery_fee : (int) config('pj_laundry.courier_delivery_fee', 0))
                : 0;

            $order->update([
                'delivery_method' => $method,
                'delivery_address' => $method === 'courier' ? $details['delivery_address'] : null,
                'delivery_fee' => $fee,
                'delivery_status' => $method === 'courier' ? 'pending' : 'not_required',
                'payment_preference' => $details['payment_preference'],
                'total_price' => $order->total_price - $order->delivery_fee + $fee,
                'total_confirmed_at' => $fee !== $order->delivery_fee ? null : $order->total_confirmed_at,
            ]);

            $this->refresh();
        });
    }

    public function hasActiveTransport(): bool
    {
        return in_array($this->delivery_status, ['scheduled', 'in_transit'], true)
            || in_array($this->pickup_status, ['scheduled', 'collected'], true);
    }

    /** @return array<string, mixed> */
    public function cancellationUpdates(string $reason): array
    {
        $updates = ['status' => 'cancelled', 'cancellation_reason' => $reason];
        if ($this->pickup_requested && in_array($this->pickup_status, ['pending', 'scheduled', 'collected'], true)) {
            $updates['pickup_status'] = 'cancelled';
        }
        if ($this->delivery_method === 'courier' && in_array($this->delivery_status, ['pending', 'scheduled', 'in_transit'], true)) {
            $updates['delivery_status'] = 'cancelled';
        }

        return $updates;
    }

    public function changeStatus(string $status, ?int $actorId = null, ?string $reason = null, bool $transportStopped = false): void
    {
        DB::transaction(function () use ($status, $actorId, $reason, $transportStopped): void {
            $order = self::query()->lockForUpdate()->findOrFail($this->id);

            if ($status === $order->status) {
                return;
            }

            $next = [
                'pending' => ['confirmed', 'cancelled'],
                'confirmed' => ['processing', 'cancelled'],
                'processing' => ['ready', 'cancelled'],
                'ready' => ['delivered', 'cancelled'],
            ];
            if (! in_array($status, $next[$order->status] ?? [], true)) {
                throw ValidationException::withMessages(['status' => 'Status harus mengikuti tahapan pengerjaan.']);
            }
            if ($status === 'confirmed' && $order->pickup_requested && $order->pickup_status !== 'received') {
                throw ValidationException::withMessages(['status' => 'Terima cucian di outlet setelah penjemputan terlebih dahulu.']);
            }
            if ($status === 'processing' && $order->pickup_requested && $order->pickup_status !== 'received') {
                throw ValidationException::withMessages(['status' => 'Terima cucian di outlet terlebih dahulu.']);
            }
            if (in_array($status, ['processing', 'ready'], true) && $order->total_confirmed_at === null) {
                throw ValidationException::withMessages(['status' => 'Konfirmasi hasil timbang sebelum memproses pesanan.']);
            }
            if ($status === 'cancelled' && trim($reason ?? '') === '') {
                throw ValidationException::withMessages(['status' => 'Isi alasan pembatalan.']);
            }
            if ($status === 'cancelled' && $order->hasActiveTransport() && ! $transportStopped) {
                throw ValidationException::withMessages(['status' => 'Konfirmasi penjemputan atau pengantaran sudah dihentikan.']);
            }
            if ($status === 'cancelled' && $order->payment()->exists()) {
                throw ValidationException::withMessages([
                    'status' => 'Pesanan yang sudah dibayar tidak dapat dibatalkan sebelum pengembalian dana dicatat.',
                ]);
            }

            if ($order->delivery_method === 'courier' && $status === 'delivered' && $order->delivery_status !== 'delivered') {
                throw ValidationException::withMessages(['status' => 'Selesaikan pengantaran dan catat pembayaran terlebih dahulu.']);
            }

            if ($status === 'delivered' && ! $order->payment()->exists()) {
                throw ValidationException::withMessages(['status' => 'Catat pembayaran sebelum menyelesaikan pesanan.']);
            }

            if ($order->delivery_status === 'delivered' && $status !== 'delivered') {
                throw ValidationException::withMessages(['status' => 'Pengantaran yang selesai tidak dapat diubah.']);
            }

            if ($status !== 'cancelled' && $order->delivery_method === 'courier' && in_array($order->delivery_status, ['scheduled', 'in_transit', 'delivered'], true)
                && ! in_array($status, ['ready', 'delivered'], true)) {
                throw ValidationException::withMessages(['status' => 'Status tidak dapat diubah selama pengantaran berjalan.']);
            }

            $previous = $order->status;
            $order->update($status === 'cancelled' ? $order->cancellationUpdates(trim($reason)) : ['status' => $status]);
            $order->recordEvent('status_changed', ['from' => $previous, 'to' => $status, 'reason' => $reason], $actorId);
            $this->status = $status;
        });
    }

    public function updatePickupProgress(string $status, ?string $scheduledAt, ?int $actorId): void
    {
        DB::transaction(function () use ($status, $scheduledAt, $actorId): void {
            $order = self::query()->lockForUpdate()->findOrFail($this->id);
            $next = ['pending' => ['scheduled'], 'scheduled' => ['scheduled', 'collected'], 'collected' => ['received']];
            if (! $order->pickup_requested || ! in_array($order->status, ['pending', 'confirmed'], true)
                || ! in_array($status, $next[$order->pickup_status] ?? [], true)) {
                throw ValidationException::withMessages(['pickup_status' => 'Tahap penjemputan belum dapat diperbarui.']);
            }
            if ($status === 'scheduled' && ($scheduledAt === null || CarbonImmutable::parse($scheduledAt, config('pj_laundry.timezone'))->lessThan(now(config('pj_laundry.timezone'))->startOfMinute()))) {
                throw ValidationException::withMessages(['pickup_status' => 'Pilih jadwal jemput saat ini atau setelahnya.']);
            }
            $updates = ['pickup_status' => $status];
            if ($status === 'scheduled') {
                $updates['pickup_scheduled_at'] = CarbonImmutable::parse($scheduledAt, config('pj_laundry.timezone'))->utc();
            }
            if ($status === 'collected') {
                $updates['pickup_collected_at'] = now();
            }
            $previous = $order->pickup_status;
            $order->update($updates);
            $order->recordEvent('pickup_changed', ['from' => $previous, 'to' => $status], $actorId);
            $this->refresh();
        });
    }

    public function updateDeliveryProgress(string $status, ?string $scheduledAt, ?int $actorId = null): void
    {
        DB::transaction(function () use ($status, $scheduledAt, $actorId): void {
            $order = self::query()->lockForUpdate()->findOrFail($this->id);
            $transitions = [
                'pending' => ['scheduled'],
                'scheduled' => ['scheduled', 'in_transit'],
                'in_transit' => ['delivered'],
            ];

            if ($order->delivery_method !== 'courier' || $order->status !== 'ready'
                || ! in_array($status, $transitions[$order->delivery_status] ?? [], true)) {
                throw ValidationException::withMessages(['delivery_status' => 'Tahap pengantaran belum dapat diperbarui.']);
            }

            if ($status === 'scheduled' && $order->total_confirmed_at === null) {
                throw ValidationException::withMessages(['delivery_status' => 'Konfirmasi total akhir sebelum menjadwalkan pengantaran.']);
            }

            if ($status === 'delivered' && ! $order->payment()->exists()) {
                throw ValidationException::withMessages(['delivery_status' => 'Catat pembayaran sebelum menyelesaikan pengantaran.']);
            }

            $updates = ['delivery_status' => $status];
            if ($status === 'scheduled' && $scheduledAt !== null) {
                $updates['delivery_scheduled_at'] = CarbonImmutable::parse($scheduledAt, config('pj_laundry.timezone'))->utc();
            }
            if ($status === 'delivered') {
                $updates['status'] = 'delivered';
            }
            $order->update($updates);
            $order->recordEvent('delivery_changed', ['to' => $status], $actorId);
            $this->refresh();
        });
    }

    /** @param array<int, int|float|string> $quantities */
    public function confirmTotal(array $quantities, ?int $actorId = null): void
    {
        DB::transaction(function () use ($quantities, $actorId): void {
            $order = self::query()->lockForUpdate()->findOrFail($this->id);
            if (! (in_array($order->status, ['pending', 'confirmed', 'processing'], true)
                || ($order->status === 'ready' && $order->total_confirmed_at === null))
                || in_array($order->delivery_status, ['scheduled', 'in_transit', 'delivered'], true) || $order->payment()->exists()) {
                throw ValidationException::withMessages(['quantities' => 'Total tidak dapat diubah setelah pesanan siap atau dibayar.']);
            }
            if (count($quantities) !== count($order->items)) {
                throw ValidationException::withMessages(['quantities' => 'Jumlah item tidak sesuai dengan pesanan.']);
            }

            $items = $order->items;
            $additional = $order->total_price - array_sum(array_column($items, 'subtotal'));
            foreach ($items as $index => &$item) {
                if (! isset($quantities[$index]) || ! is_numeric($quantities[$index]) || (float) $quantities[$index] <= 0 || (float) $quantities[$index] > 10000) {
                    throw ValidationException::withMessages(['quantities' => 'Jumlah setiap layanan harus lebih dari nol.']);
                }
                if (isset($item['quantity_type']) && ! in_array($item['quantity_type'], ['weight', 'area'], true)
                    && floor((float) $quantities[$index]) !== (float) $quantities[$index]) {
                    throw ValidationException::withMessages(['quantities' => 'Jumlah layanan satuan harus berupa bilangan bulat.']);
                }
                $item['quantity'] = (float) $quantities[$index];
                $item['subtotal'] = (int) round($item['quantity'] * $item['price_per_unit']);
            }
            unset($item);

            $order->update([
                'items' => $items,
                'total_price' => $additional + array_sum(array_column($items, 'subtotal')),
                'total_confirmed_at' => now(),
            ]);
            $order->recordEvent('total_confirmed', ['total' => $order->total_price], $actorId);
            $this->refresh();
        });
    }

    /**
     * Generate nomor pesanan unik.
     */
    public static function generateOrderNumber(): string
    {
        $date = now()->format('Ymd');
        $sequence = str_pad((string) (static::whereDate('created_at', today())->count() + 1), 4, '0', STR_PAD_LEFT);

        return "PJL-{$date}-{$sequence}";
    }
}
