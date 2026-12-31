<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class WalkInOrderTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_cashier_can_record_a_walk_in_order_and_payment_without_a_customer_account(): void
    {
        $admin = User::create(['name' => 'Kasir', 'email' => 'kasir@example.test', 'password' => 'test-password', 'role' => 'admin']);
        Service::create(['service_key' => 'kiloan', 'name' => 'Cuci Kiloan', 'category' => 'Kiloan',
            'description' => 'Cuci pakaian', 'price' => 6000, 'unit' => 'kg', 'quantity_type' => 'weight', 'is_active' => true]);
        $outlet = config('pj_laundry.outlets.0.name');
        $this->actingAs($admin);

        $response = $this->postJson(route('admin.orders.walk-in'), [
            'customer_name' => 'Maya', 'customer_phone' => '081234567890', 'outlet' => $outlet,
            'items' => [['service_key' => 'kiloan', 'quantity' => 2.5]], 'payment_preference' => 'cash',
        ])->assertCreated();

        $order = Order::where('order_number', $response->json('order_number'))->firstOrFail();
        $this->assertNull($order->user_id);
        $this->assertSame('walk_in', $order->order_source);
        $this->assertSame(15000, $order->total_price);
        $this->assertNotNull($order->total_confirmed_at);
        $this->get(route('admin.orders.index', ['q' => 'Maya']))->assertOk()->assertSee('Maya');
        $this->postJson(route('admin.payments.store', $order), ['method' => 'cash', 'amount_received' => 20000])
            ->assertCreated()->assertJsonPath('receipt.customer_name', 'Maya')->assertJsonPath('receipt.change_amount', 5000);
        $this->assertDatabaseHas('payments', ['order_id' => $order->id, 'amount' => 15000]);
    }

    public function test_unavailable_service_cannot_be_added_to_a_walk_in_order(): void
    {
        $admin = User::create(['name' => 'Kasir', 'email' => 'kasir@example.test', 'password' => 'test-password', 'role' => 'admin']);
        $this->actingAs($admin);

        $this->postJson(route('admin.orders.walk-in'), [
            'customer_name' => 'Maya', 'outlet' => config('pj_laundry.outlets.0.name'),
            'items' => [['service_key' => 'missing', 'quantity' => 1]], 'payment_preference' => 'cash',
        ])->assertUnprocessable()->assertJsonValidationErrors('items');
        $this->assertDatabaseCount('orders', 0);
    }
}
