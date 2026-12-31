<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Service;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Tymon\JWTAuth\Facades\JWTAuth;

class OrderController extends Controller
{
    /**
     * Daftar pesanan milik pengguna yang login.
     */
    public function index(): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        $orders = $user->orders()
            ->with('payment')
            ->latest()
            ->get()
            ->map(fn (Order $order): array => $this->formatOrder($order));

        return response()->json(['orders' => $orders]);
    }

    /**
     * Buat pesanan baru.
     */
    public function store(Request $request): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        $data = $request->validate([
            'outlet' => ['required', 'string', Rule::in($this->activeOutletNames())],
            'items' => ['required', 'array', 'min:1'],
            'items.*.service_key' => ['required', 'string', 'exists:services,service_key'],
            'items.*.quantity' => ['required', 'numeric', 'min:0.1'],
            'pickup_requested' => ['boolean'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'pickup_address' => ['required_if:pickup_requested,1', 'nullable', 'string', 'min:8', 'max:1000'],
            'pickup_scheduled_at' => ['nullable', 'date_format:Y-m-d\\TH:i'],
            ...$this->deliveryRules(),
        ]);

        $quote = Order::priceItems($data['items']);
        $orderItems = $quote['items'];
        $totalPrice = $quote['subtotal'];

        if (($data['pickup_requested'] ?? false)) {
            $pickupService = Service::query()
                ->where('service_key', 'pickup')
                ->where('is_active', true)
                ->first();

            if ($pickupService) {
                $totalPrice += $pickupService->price;
            }
        }

        $deliveryMethod = $data['delivery_method'] ?? 'outlet';
        $deliveryFee = $deliveryMethod === 'courier' ? (int) config('pj_laundry.courier_delivery_fee', 0) : 0;
        $totalPrice += $deliveryFee;

        $order = Order::create([
            'user_id' => $user->id,
            'order_number' => Order::generateOrderNumber(),
            'outlet' => $data['outlet'] ?? null,
            'items' => $orderItems,
            'pickup_requested' => $data['pickup_requested'] ?? false,
            'pickup_status' => ($data['pickup_requested'] ?? false) ? 'pending' : 'not_required',
            'total_price' => $totalPrice,
            'status' => 'pending',
            'notes' => $data['notes'] ?? null,
            'pickup_address' => ($data['pickup_requested'] ?? false) ? ($data['pickup_address'] ?? null) : null,
            'pickup_scheduled_at' => ($data['pickup_requested'] ?? false) && ! empty($data['pickup_scheduled_at'])
                ? CarbonImmutable::parse($data['pickup_scheduled_at'], config('pj_laundry.timezone'))->utc() : null,
            'delivery_method' => $deliveryMethod,
            'delivery_address' => $deliveryMethod === 'courier' ? $data['delivery_address'] : null,
            'delivery_fee' => $deliveryFee,
            'delivery_status' => $deliveryMethod === 'courier' ? 'pending' : 'not_required',
            'payment_preference' => $data['payment_preference'] ?? 'cash',
        ]);
        $order->recordEvent('created', ['source' => 'online'], $user->id);

        return response()->json([
            'message' => 'Pesanan berhasil dibuat.',
            'order' => $this->formatOrder($order),
        ], 201);
    }

    public function delivery(Request $request, Order $order): JsonResponse
    {
        $user = $request->user();
        $customerOrder = $user->orders()->findOrFail($order->id);
        $data = $request->validate($this->deliveryRules(required: true));
        $customerOrder->saveDeliveryPreference($data);

        return response()->json(['message' => 'Pilihan pengantaran diperbarui.', 'order' => $this->formatOrder($customerOrder)]);
    }

    /** @return array<string, array<int, string>> */
    private function deliveryRules(bool $required = false): array
    {
        return [
            'delivery_method' => [$required ? 'required' : 'sometimes', 'string', 'in:outlet,courier'],
            'delivery_address' => ['required_if:delivery_method,courier', 'nullable', 'string', 'min:8', 'max:1000'],
            'payment_preference' => [$required ? 'required' : 'sometimes', 'string', 'in:cash,transfer,qris'],
        ];
    }

    /**
     * Detail satu pesanan.
     */
    public function show(Order $order): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        if ($order->user_id !== $user->id) {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        return response()->json($this->formatOrder($order));
    }

    /**
     * Perbarui data/status pesanan (disiapkan untuk role admin).
     */
    public function update(Request $request, Order $order): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        $data = $request->validate([
            'status' => ['sometimes', 'required', 'string', 'in:pending,confirmed,processing,ready,delivered,cancelled'],
            'reason' => ['required_if:status,cancelled', 'nullable', 'string', 'max:1000'],
            'transport_stopped' => ['sometimes', 'boolean'],
        ]);

        if (isset($data['status'])) {
            $order->changeStatus($data['status'], $user->id, $data['reason'] ?? null, (bool) ($data['transport_stopped'] ?? false));
        }

        return response()->json([
            'message' => 'Pesanan berhasil diperbarui.',
            'order' => $this->formatOrder($order),
        ]);
    }

    /** @return array<int, string> */
    private function activeOutletNames(): array
    {
        return collect(config('pj_laundry.outlets', []))
            ->filter(fn (array $outlet): bool => ($outlet['is_active'] ?? false) === true)
            ->pluck('name')
            ->values()
            ->all();
    }

    /**
     * Hapus pesanan (disiapkan untuk role admin).
     */
    public function destroy(Order $order): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        $order->delete();

        return response()->json([
            'message' => 'Pesanan berhasil dihapus.',
        ]);
    }

    /**
     * Format data pesanan untuk response JSON.
     *
     * @return array<string, mixed>
     */
    private function formatOrder(Order $order): array
    {
        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'outlet' => $order->outlet,
            'items' => $order->items,
            'pickup_requested' => $order->pickup_requested,
            'pickup_status' => $order->pickup_status,
            'cancellation_reason' => $order->cancellation_reason,
            'refunded' => $order->payment?->refunded_at !== null,
            'pickup_address' => $order->pickup_address,
            'pickup_scheduled_at' => $order->pickup_scheduled_at?->toIso8601String(),
            'delivery_method' => $order->delivery_method,
            'delivery_address' => $order->delivery_address,
            'delivery_fee' => $order->delivery_fee,
            'delivery_scheduled_at' => $order->delivery_scheduled_at?->toIso8601String(),
            'delivery_status' => $order->delivery_status,
            'payment_preference' => $order->payment_preference,
            'can_change_delivery' => $order->canChangeDelivery(),
            'paid' => $order->payment !== null,
            'total_confirmed' => $order->total_confirmed_at !== null,
            'total_price' => $order->total_price,
            'status' => $order->status,
            'notes' => $order->notes,
            'created_at' => $order->created_at?->toIso8601String(),
        ];
    }
}
