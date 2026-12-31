<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class OrderDeliveryWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_delivery_preference_recalculates_the_total_without_duplicate_fees(): void
    {
        config(['pj_laundry.courier_delivery_fee' => 5000]);
        $order = $this->makeOrder();

        $order->saveDeliveryPreference([
            'delivery_method' => 'courier', 'delivery_address' => 'Jl. Melati No. 12', 'payment_preference' => 'cash',
        ]);
        $this->assertSame(15000, $order->total_price);
        $this->assertSame(5000, $order->delivery_fee);
        $this->assertSame('pending', $order->delivery_status);

        $order->saveDeliveryPreference([
            'delivery_method' => 'courier', 'delivery_address' => 'Jl. Melati No. 15', 'payment_preference' => 'qris',
        ]);
        $this->assertSame(15000, $order->total_price);

        $order->saveDeliveryPreference([
            'delivery_method' => 'outlet', 'delivery_address' => null, 'payment_preference' => 'cash',
        ]);
        $this->assertSame(10000, $order->total_price);
        $this->assertNull($order->delivery_address);
        $this->assertSame('not_required', $order->delivery_status);
    }

    public function test_courier_delivery_is_scheduled_paid_and_completed_in_order(): void
    {
        $order = $this->makeOrder('courier', 'ready');
        $admin = User::create(['name' => 'Kasir', 'email' => 'kasir@example.test', 'password' => 'test-password', 'role' => 'admin']);
        $this->actingAs($admin);
        $schedule = now('Asia/Jakarta')->addDay()->format('Y-m-d\TH:i');

        $this->patchJson(route('admin.orders.total', $order), ['quantities' => [1]])
            ->assertOk()->assertJsonPath('total', 10000);
        $this->patchJson(route('admin.orders.delivery', $order), ['status' => 'scheduled', 'scheduled_at' => $schedule])
            ->assertOk()->assertJsonPath('deliveryStatus', 'scheduled');
        $this->patchJson(route('admin.orders.delivery', $order), ['status' => 'in_transit'])
            ->assertOk()->assertJsonPath('deliveryStatus', 'in_transit');
        $this->patchJson(route('admin.orders.delivery', $order), ['status' => 'delivered'])
            ->assertUnprocessable();
        $this->postJson(route('admin.payments.store', $order), ['method' => 'cash', 'amount_received' => 10000])
            ->assertCreated();
        $this->patchJson(route('admin.orders.delivery', $order), ['status' => 'delivered'])
            ->assertOk()->assertJsonPath('status', 'delivered');

        $this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => 'delivered', 'delivery_status' => 'delivered']);
    }

    public function test_confirming_total_uses_recorded_unit_prices_and_preserves_delivery_fees(): void
    {
        $order = $this->makeOrder('courier');
        $order->update(['delivery_fee' => 5000, 'total_price' => 15000]);

        $order->confirmTotal([1.5]);

        $this->assertSame(20000, $order->total_price);
        $this->assertSame(15000, $order->items[0]['subtotal']);
        $this->assertNotNull($order->total_confirmed_at);
    }

    public function test_courier_order_cannot_finish_or_record_cash_before_dispatch(): void
    {
        $order = $this->makeOrder('courier', 'ready');
        $admin = User::create(['name' => 'Kasir', 'email' => 'kasir@example.test', 'password' => 'test-password', 'role' => 'admin']);
        $this->actingAs($admin);

        $this->postJson(route('admin.payments.store', $order), ['method' => 'cash', 'amount_received' => 10000])
            ->assertUnprocessable();
        $this->expectException(ValidationException::class);
        $order->changeStatus('delivered');
    }

    private function makeOrder(string $method = 'outlet', string $status = 'pending'): Order
    {
        $customer = User::create(['name' => 'Customer', 'email' => 'customer@example.test', 'password' => 'test-password']);

        return Order::create([
            'user_id' => $customer->id, 'order_number' => 'PJL-TEST-001', 'outlet' => 'Outlet',
            'items' => [['name' => 'Cuci', 'quantity' => 1, 'unit' => 'kg', 'price_per_unit' => 10000, 'subtotal' => 10000]],
            'pickup_requested' => false, 'total_price' => 10000, 'status' => $status,
            'delivery_method' => $method, 'delivery_address' => $method === 'courier' ? 'Jl. Melati No. 12' : null,
            'delivery_fee' => 0, 'delivery_status' => $method === 'courier' ? 'pending' : 'not_required',
            'payment_preference' => 'cash',
        ]);
    }
}
