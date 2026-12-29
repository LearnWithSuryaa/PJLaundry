<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Service;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    private const ORDER_STATUSES = [
        'pending' => 'Menunggu konfirmasi',
        'confirmed' => 'Dikonfirmasi',
        'processing' => 'Sedang diproses',
        'ready' => 'Siap diambil',
        'delivered' => 'Selesai',
        'cancelled' => 'Dibatalkan',
    ];

    public function loginPage(): View
    {
        return view('admin.login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials) || ! in_array($request->user()?->role, ['admin', 'cashier'], true)
            || ! $request->user()?->is_active) {
            Auth::logout();

            return back()->withErrors(['email' => 'Email atau kata sandi admin tidak cocok.'])
                ->onlyInput('email');
        }

        $request->session()->regenerate();

        $user = $request->user();
        if ($user->role === 'cashier') {
            return redirect()->route('admin.orders.index', ['workspace' => 'cashier', 'outlet' => $user->outlet]);
        }

        return redirect()->intended(route('admin.orders.index'));
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }

    public function orders(Request $request): View
    {
        $rawStatus = (string) $request->query('filter', '');
        $selectedStatus = array_key_exists($rawStatus, self::ORDER_STATUSES) ? $rawStatus : '';
        $search = trim((string) $request->query('q', ''));
        $workspace = $request->user()->role === 'cashier' || $request->query('workspace') === 'cashier' ? 'cashier' : 'admin';
        $outlets = config('pj_laundry.outlets', []);
        $outletNames = array_column($outlets, 'name');
        $outlet = $request->user()->role === 'cashier' ? $request->user()->outlet : $request->query('outlet', '');
        $availableOutletNames = $workspace === 'cashier'
            ? array_column(array_filter($outlets, fn (array $item): bool => $item['is_active']), 'name')
            : $outletNames;
        if ($request->user()->role !== 'cashier') {
            $outlet = is_string($outlet) && in_array($outlet, $availableOutletNames, true) ? $outlet : '';
        }
        if ($workspace === 'cashier' && $outlet === '' && $request->user()->role !== 'cashier') {
            $outlet = collect($outlets)->firstWhere('is_active', true)['name'] ?? '';
        }
        $paymentFilter = $request->query('payment', '');
        $paymentFilter = in_array($paymentFilter, ['paid', 'unpaid'], true) ? $paymentFilter : '';
        $tabs = $workspace === 'cashier' ? ['dashboard', 'orders', 'reports'] : ['dashboard', 'orders', 'services', 'outlets', 'staff', 'reports'];
        $tab = $request->query('tab', 'dashboard');
        $tab = in_array($tab, $tabs, true) ? $tab : 'dashboard';

        $scope = Order::query()->when($outlet !== '', fn ($query) => $query->where('outlet', $outlet));
        $statusCounts = (clone $scope)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->all();

        $totalOrders = array_sum($statusCounts);
        $pickupCount = Order::query()
            ->where('pickup_requested', true)
            ->whereIn('status', ['pending', 'confirmed', 'processing', 'ready'])
            ->count();

        $unpaidCount = (clone $scope)->whereDoesntHave('payment')->where('status', '!=', 'cancelled')->count();
        $queues = [
            'pickup' => ['label' => 'Penjemputan', 'query' => fn ($query) => $query->whereIn('status', ['pending', 'confirmed'])
                ->where('pickup_requested', true)->whereIn('pickup_status', ['pending', 'scheduled', 'collected'])],
            'weigh' => ['label' => 'Belum ditimbang', 'query' => fn ($query) => $query->whereIn('status', ['pending', 'confirmed', 'processing'])->whereNull('total_confirmed_at')],
            'processing' => ['label' => 'Sedang diproses', 'query' => fn ($query) => $query->where('status', 'processing')],
            'handover' => ['label' => 'Siap diserahkan', 'query' => fn ($query) => $query->where('status', 'ready')],
        ];
        $queue = $request->query('queue', '');
        $queue = is_string($queue) && isset($queues[$queue]) ? $queue : '';
        $queueCounts = collect($queues)->map(fn (array $entry): array => [
            'label' => $entry['label'], 'count' => $entry['query'](clone $scope)->count(),
        ])->all();
        $orders = (clone $scope)
            ->with(['user:id,name,email,phone', 'payment'])
            ->when($queue !== '', fn ($query) => $queues[$queue]['query']($query))
            ->when($selectedStatus !== '', fn ($query) => $query->where('status', $selectedStatus))
            ->when($paymentFilter === 'paid', fn ($query) => $query->whereHas('payment'))
            ->when($paymentFilter === 'unpaid', fn ($query) => $query->whereDoesntHave('payment'))
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('order_number', 'like', "%{$search}%")
                        ->orWhere('walk_in_name', 'like', "%{$search}%")
                        ->orWhere('walk_in_phone', 'like', "%{$search}%")
                        ->orWhereHas('user', fn ($userQuery) => $userQuery
                            ->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%"));
                });
            })
            ->latest()
            ->paginate(20)
            ->withQueryString();

        if ($request->query('classic') === '1') {
            return view('admin.orders', [
                'orders' => $orders,
                'statuses' => self::ORDER_STATUSES,
                'statusCounts' => $statusCounts,
                'totalOrders' => $totalOrders,
                'pickupCount' => $pickupCount,
                'selectedStatus' => $selectedStatus,
                'search' => $search,
            ]);
        }

        $events = DB::table('order_events')->leftJoin('users', 'users.id', '=', 'order_events.actor_id')
            ->whereIn('order_events.order_id', $orders->getCollection()->pluck('id'))
            ->orderByDesc('order_events.id')
            ->get(['order_events.*', 'users.name as actor_name'])->groupBy('order_id');

        return view('admin.workspace', [
            'workspaceData' => [
                'workspace' => $workspace,
                'tab' => $tab,
                'outlet' => $outlet,
                'outlets' => array_values($outlets),
                'logoUrl' => config('pj_laundry.logo_url'),
                'paymentFilter' => $paymentFilter,
                'filter' => $selectedStatus,
                'search' => $search,
                'statuses' => self::ORDER_STATUSES,
                'statusCounts' => $statusCounts,
                'totalOrders' => $totalOrders,
                'unpaidCount' => $unpaidCount,
                'isAdmin' => $request->user()->role === 'admin',
                'queue' => $queue,
                'queues' => $queueCounts,
                'userName' => $request->user()->name,
                'orders' => $orders->getCollection()->map(fn (Order $order): array => [
                    'id' => $order->id,
                    'number' => $order->order_number,
                    'customer' => $order->user?->name ?? $order->walk_in_name,
                    'email' => $order->user?->email,
                    'phone' => $order->user?->phone ?? $order->walk_in_phone,
                    'source' => $order->order_source,
                    'outlet' => $order->outlet,
                    'items' => $order->items,
                    'notes' => $order->notes,
                    'pickup' => $order->pickup_requested,
                    'pickupStatus' => $order->pickup_status,
                    'pickupScheduleInput' => $order->pickup_scheduled_at?->setTimezone(config('pj_laundry.timezone'))->format('Y-m-d\TH:i'),
                    'cancellationReason' => $order->cancellation_reason,
                    'refunded' => $order->payment?->refunded_at !== null,
                    'events' => ($events->get($order->id) ?? collect())->map(fn ($event): array => [
                        'type' => $event->type, 'actor' => $event->actor_name,
                        'details' => json_decode($event->details ?? '{}', true),
                        'createdAt' => CarbonImmutable::parse($event->created_at)->toIso8601String(),
                    ])->values()->all(),
                    'pickupAddress' => $order->pickup_address,
                    'pickupScheduledAt' => $order->pickup_scheduled_at?->setTimezone(config('pj_laundry.timezone'))->format('d M Y H:i'),
                    'deliveryMethod' => $order->delivery_method,
                    'deliveryAddress' => $order->delivery_address,
                    'deliveryFee' => $order->delivery_fee,
                    'deliveryStatus' => $order->delivery_status,
                    'deliveryScheduledAt' => $order->delivery_scheduled_at?->setTimezone(config('pj_laundry.timezone'))->format('Y-m-d\TH:i'),
                    'paymentPreference' => $order->payment_preference,
                    'totalConfirmed' => $order->total_confirmed_at !== null,
                    'total' => $order->total_price,
                    'status' => $order->status,
                    'createdAt' => $order->created_at?->toIso8601String(),
                    'paid' => $order->payment !== null,
                    'statusUrl' => route('admin.orders.update', $order),
                    'paymentUrl' => route('admin.payments.store', $order),
                    'receiptUrl' => route('admin.payments.receipt', $order),
                    'deliveryUrl' => route('admin.orders.delivery', $order),
                    'pickupUrl' => route('admin.orders.pickup', $order),
                    'refundUrl' => route('admin.payments.refund', $order),
                    'totalUrl' => route('admin.orders.total', $order),
                ])->values()->all(),
                'pagination' => ['previous' => $orders->previousPageUrl(), 'next' => $orders->nextPageUrl(), 'page' => $orders->currentPage(), 'lastPage' => $orders->lastPage()],
                'services' => $tab === 'services' ? Service::query()->orderBy('name')->get()->map(fn (Service $service): array => [
                    'id' => $service->id, 'name' => $service->name, 'category' => $service->category,
                    'description' => $service->description, 'price' => $service->price, 'unit' => $service->unit,
                    'quantity_type' => $service->quantity_type, 'estimate' => $service->estimate,
                    'calculatable' => $service->calculatable, 'is_active' => $service->is_active,
                    'updateUrl' => route('services.update', $service), 'deleteUrl' => route('services.destroy', $service),
                ])->all() : [],
                'walkInServices' => in_array($tab, ['dashboard', 'orders'], true)
                    ? Service::query()->where('is_active', true)->whereNotNull('service_key')->where('service_key', '!=', 'pickup')
                        ->orderBy('category')->orderBy('name')->get()->map(fn (Service $service): array => [
                            'key' => $service->service_key, 'name' => $service->name, 'price' => $service->price,
                            'unit' => $service->unit, 'quantityType' => $service->quantity_type,
                        ])->all() : [],
                'staff' => $tab === 'staff' && $request->user()->role === 'admin'
                    ? User::query()->whereIn('role', ['admin', 'cashier'])->orderBy('name')->get()->map(fn (User $staff): array => [
                        'id' => $staff->id, 'name' => $staff->name, 'email' => $staff->email, 'phone' => $staff->phone,
                        'role' => $staff->role, 'outlet' => $staff->outlet, 'isActive' => $staff->is_active,
                        'isSelf' => $staff->id === $request->user()->id,
                        'updateUrl' => route('admin.staff.update', $staff),
                        'deleteUrl' => route('admin.staff.destroy', $staff),
                    ])->all() : [],
                'urls' => ['workspace' => route('admin.orders.index'), 'summary' => route('admin.payments.summary'), 'serviceStore' => route('services.store'), 'logout' => route('admin.logout'), 'home' => route('home'),
                    'staffStore' => route('admin.staff.store')],
                'walkInUrl' => route('admin.orders.walk-in'),
            ],
        ]);
    }

    public function storeWalkIn(Request $request): JsonResponse
    {
        abort_if($request->user()->role === 'cashier' && $request->input('outlet') !== $request->user()->outlet, 403);
        $activeOutlets = collect(config('pj_laundry.outlets', []))->where('is_active', true)->pluck('name')->all();
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_phone' => ['nullable', 'string', 'max:30'],
            'outlet' => ['required', 'string', Rule::in($activeOutlets)],
            'items' => ['required', 'array', 'list', 'min:1', 'max:50'],
            'items.*' => ['required', 'array:service_key,quantity'],
            'items.*.service_key' => ['required', 'string', 'distinct', 'not_in:pickup'],
            'items.*.quantity' => ['required', 'numeric', 'min:0.1', 'max:10000'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'payment_preference' => ['required', 'string', Rule::in(['cash', 'transfer', 'qris'])],
        ]);
        $quote = Order::priceItems($data['items']);
        $order = Order::create([
            'user_id' => null, 'order_source' => 'walk_in', 'walk_in_name' => $data['customer_name'],
            'walk_in_phone' => $data['customer_phone'] ?? null, 'order_number' => Order::generateOrderNumber(),
            'outlet' => $data['outlet'], 'items' => $quote['items'], 'total_price' => $quote['subtotal'],
            'pickup_requested' => false, 'delivery_method' => 'outlet', 'delivery_fee' => 0,
            'delivery_status' => 'not_required', 'payment_preference' => $data['payment_preference'],
            'notes' => $data['notes'] ?? null, 'status' => 'confirmed', 'total_confirmed_at' => now(),
        ]);
        $order->recordEvent('created', ['source' => 'walk_in'], $request->user()->id);

        return response()->json(['message' => 'Pesanan outlet berhasil dibuat.', 'order_number' => $order->order_number], 201);
    }

    public function updateOrder(Request $request, Order $order): RedirectResponse
    {
        $this->ensureOrderOutlet($request->user(), $order);
        $data = $request->validate([
            'status' => ['required', 'string', Rule::in(array_keys(self::ORDER_STATUSES))],
            'reason' => ['required_if:status,cancelled', 'nullable', 'string', 'max:1000'],
            'transport_stopped' => ['sometimes', 'boolean'],
        ]);

        $order->changeStatus($data['status'], $request->user()->id, $data['reason'] ?? null, (bool) ($data['transport_stopped'] ?? false));

        return redirect()->route('admin.orders.index', array_filter($request->only(['workspace', 'tab', 'outlet', 'payment', 'filter', 'q', 'page'])))
            ->with('status', "Status pesanan {$order->order_number} diperbarui menjadi ".self::ORDER_STATUSES[$data['status']].'.');
    }

    public function updateDelivery(Request $request, Order $order): JsonResponse
    {
        $this->ensureOrderOutlet($request->user(), $order);
        $data = $request->validate([
            'status' => ['required', 'string', Rule::in(['scheduled', 'in_transit', 'delivered'])],
            'scheduled_at' => ['required_if:status,scheduled', 'nullable', 'date_format:Y-m-d\TH:i'],
        ]);

        if ($data['status'] === 'scheduled' && CarbonImmutable::parse($data['scheduled_at'], config('pj_laundry.timezone'))
            ->lessThan(now(config('pj_laundry.timezone'))->startOfMinute())) {
            return response()->json(['message' => 'Jadwal pengantaran tidak boleh berada di masa lalu.'], 422);
        }

        $order->updateDeliveryProgress($data['status'], $data['scheduled_at'] ?? null, $request->user()->id);

        return response()->json([
            'message' => 'Pengantaran berhasil diperbarui.',
            'deliveryStatus' => $order->delivery_status,
            'deliveryScheduledAt' => $order->delivery_scheduled_at?->setTimezone(config('pj_laundry.timezone'))->format('Y-m-d\TH:i'),
            'status' => $order->status,
        ]);
    }

    public function updatePickup(Request $request, Order $order): JsonResponse
    {
        $this->ensureOrderOutlet($request->user(), $order);
        $data = $request->validate([
            'status' => ['required', 'string', Rule::in(['scheduled', 'collected', 'received'])],
            'scheduled_at' => ['required_if:status,scheduled', 'nullable', 'date_format:Y-m-d\TH:i'],
        ]);
        $order->updatePickupProgress($data['status'], $data['scheduled_at'] ?? null, $request->user()->id);

        return response()->json([
            'message' => 'Penjemputan berhasil diperbarui.',
            'pickupStatus' => $order->pickup_status,
            'pickupScheduleInput' => $order->pickup_scheduled_at?->setTimezone(config('pj_laundry.timezone'))->format('Y-m-d\TH:i'),
        ]);
    }

    public function confirmTotal(Request $request, Order $order): JsonResponse
    {
        $this->ensureOrderOutlet($request->user(), $order);
        $data = $request->validate([
            'quantities' => ['required', 'array', 'list', 'min:1'],
            'quantities.*' => ['required', 'numeric', 'gt:0', 'max:10000'],
        ]);

        $order->confirmTotal($data['quantities'], $request->user()->id);

        return response()->json([
            'message' => 'Total akhir berhasil dikonfirmasi.',
            'items' => $order->items,
            'total' => $order->total_price,
        ]);
    }

    private function ensureOrderOutlet(User $user, Order $order): void
    {
        abort_if($user->role === 'cashier' && ($user->outlet === null || $order->outlet !== $user->outlet), 403);
    }
}
