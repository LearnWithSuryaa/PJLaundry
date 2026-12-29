<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TransactionWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_pickup_and_weighing_precede_processing_and_handover(): void
    {
        $staff = $this->staff();
        $order = $this->order(true);
        $this->actingAs($staff);

        $this->patchJson(route('admin.orders.pickup', $order), ['status' => 'received'])->assertUnprocessable();
        $this->patchJson(route('admin.orders.pickup', $order), [
            'status' => 'scheduled', 'scheduled_at' => now('Asia/Jakarta')->addDay()->format('Y-m-d\TH:i'),
        ])->assertOk()->assertJsonPath('pickupStatus', 'scheduled');
        $this->patchJson(route('admin.orders.pickup', $order), ['status' => 'collected'])->assertOk();
        $this->patchJson(route('admin.orders.pickup', $order), ['status' => 'received'])->assertOk();

        $this->patch(route('admin.orders.update', $order), ['status' => 'confirmed'])->assertRedirect();
        $this->patch(route('admin.orders.update', $order), ['status' => 'processing'])->assertSessionHasErrors('status');
        $this->patchJson(route('admin.orders.total', $order), ['quantities' => [2.5]])
            ->assertOk()->assertJsonPath('total', 25000);
        $this->patch(route('admin.orders.update', $order), ['status' => 'processing'])->assertRedirect();
        $this->patch(route('admin.orders.update', $order), ['status' => 'ready'])->assertRedirect();
        $this->patch(route('admin.orders.update', $order), ['status' => 'delivered'])->assertSessionHasErrors('status');
        $this->postJson(route('admin.payments.store', $order), ['method' => 'cash', 'amount_received' => 30000])->assertCreated();
        $this->patch(route('admin.orders.update', $order), ['status' => 'delivered'])->assertRedirect();

        $this->assertSame('delivered', $order->fresh()->status);
        $this->assertDatabaseHas('order_events', ['order_id' => $order->id, 'actor_id' => $staff->id, 'type' => 'total_confirmed']);
    }

    public function test_paid_order_requires_a_recorded_full_refund_to_cancel(): void
    {
        $this->actingAs($this->staff());
        $order = $this->order();
        $order->confirmTotal([1]);
        $this->postJson(route('admin.payments.store', $order), ['method' => 'qris'])->assertCreated();
        $this->patch(route('admin.orders.update', $order), ['status' => 'cancelled', 'reason' => 'Permintaan pelanggan'])
            ->assertSessionHasErrors('status');
        $this->postJson(route('admin.payments.refund', $order), ['reason' => 'Permintaan pelanggan', 'confirmed' => false])
            ->assertUnprocessable();
        $this->postJson(route('admin.payments.refund', $order), ['reason' => 'Permintaan pelanggan', 'confirmed' => true])
            ->assertOk();
        $this->assertSame('cancelled', $order->fresh()->status);
        $this->assertNotNull($order->payment()->firstOrFail()->refunded_at);
        $this->postJson(route('admin.payments.refund', $order), ['reason' => 'Ulang', 'confirmed' => true])->assertUnprocessable();
        $this->getJson(route('admin.payments.summary'))->assertOk()->assertJsonPath('refund_total', 10000)->assertJsonPath('total', 0);
    }

    public function test_statuses_cannot_skip_or_reopen_and_cancellation_needs_a_reason(): void
    {
        $this->actingAs($this->staff());
        $order = $this->order();
        $this->patch(route('admin.orders.update', $order), ['status' => 'ready'])->assertSessionHasErrors('status');
        $this->patch(route('admin.orders.update', $order), ['status' => 'cancelled'])->assertSessionHasErrors('reason');
        $this->patch(route('admin.orders.update', $order), ['status' => 'cancelled', 'reason' => 'Duplikat'])->assertRedirect();
        $this->patch(route('admin.orders.update', $order), ['status' => 'confirmed'])->assertSessionHasErrors('status');
        $this->assertSame('Duplikat', $order->fresh()->cancellation_reason);
    }

    public function test_ready_order_cannot_be_reweighed_after_confirmation(): void
    {
        $this->actingAs($this->staff());
        $order = $this->order();
        $order->confirmTotal([1]);
        $order->update(['status' => 'ready']);
        $this->patchJson(route('admin.orders.total', $order), ['quantities' => [2]])->assertUnprocessable();
        $this->assertSame(10000, $order->fresh()->total_price);
    }

    public function test_refund_of_scheduled_delivery_requires_transport_to_be_stopped(): void
    {
        $this->actingAs($this->staff());
        $order = $this->order();
        $order->confirmTotal([1]);
        $order->update(['delivery_method' => 'courier', 'delivery_status' => 'scheduled']);
        $this->postJson(route('admin.payments.store', $order), ['method' => 'qris'])->assertCreated();
        $this->postJson(route('admin.payments.refund', $order), ['reason' => 'Batal', 'confirmed' => true])
            ->assertUnprocessable();
        $this->postJson(route('admin.payments.refund', $order), [
            'reason' => 'Batal', 'confirmed' => true, 'transport_stopped' => true,
        ])->assertOk();
        $this->assertSame('cancelled', $order->fresh()->delivery_status);
    }

    private function staff(): User
    {
        return User::create(['name' => 'Kasir', 'email' => 'kasir@example.test', 'password' => 'test-password', 'role' => 'admin']);
    }

    private function order(bool $pickup = false): Order
    {
        return Order::create([
            'user_id' => null, 'order_source' => 'walk_in', 'walk_in_name' => 'Maya',
            'order_number' => 'PJL-TEST-001', 'outlet' => config('pj_laundry.outlets.0.name'),
            'items' => [['name' => 'Cuci', 'quantity_type' => 'weight', 'quantity' => 1, 'unit' => 'kg', 'price_per_unit' => 10000, 'subtotal' => 10000]],
            'total_price' => 10000, 'status' => 'pending', 'pickup_requested' => $pickup,
            'pickup_status' => $pickup ? 'pending' : 'not_required', 'delivery_method' => 'outlet',
            'delivery_status' => 'not_required', 'payment_preference' => 'cash',
        ]);
    }
}
