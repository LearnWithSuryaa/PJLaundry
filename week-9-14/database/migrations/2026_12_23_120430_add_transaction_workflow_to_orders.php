<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->string('pickup_status', 20)->default('not_required');
            $table->timestamp('pickup_collected_at')->nullable();
            $table->text('cancellation_reason')->nullable();
        });

        Schema::table('payments', function (Blueprint $table): void {
            $table->timestamp('refunded_at')->nullable()->index();
            $table->text('refund_reason')->nullable();
            $table->foreignId('refunded_by')->nullable()->constrained('users')->nullOnDelete();
        });

        Schema::create('order_events', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type', 40);
            $table->json('details')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index(['order_id', 'id']);
        });

        DB::table('orders')->where('pickup_requested', true)
            ->whereNotIn('status', ['cancelled', 'delivered'])
            ->update(['pickup_status' => 'pending']);
        DB::table('orders')->where('pickup_requested', true)
            ->whereIn('status', ['processing', 'ready'])
            ->update(['pickup_status' => 'received']);
    }

    public function down(): void
    {
        Schema::dropIfExists('order_events');
        Schema::table('payments', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('refunded_by');
            $table->dropColumn(['refunded_at', 'refund_reason']);
        });
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropColumn(['pickup_status', 'pickup_collected_at', 'cancellation_reason']);
        });
    }
};
