<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->text('pickup_address')->nullable();
            $table->timestamp('pickup_scheduled_at')->nullable();
            $table->string('delivery_method', 20)->default('outlet');
            $table->text('delivery_address')->nullable();
            $table->unsignedInteger('delivery_fee')->default(0);
            $table->timestamp('delivery_scheduled_at')->nullable();
            $table->string('delivery_status', 20)->default('not_required');
            $table->string('payment_preference', 20)->default('cash');
            $table->timestamp('total_confirmed_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropColumn([
                'pickup_address', 'pickup_scheduled_at', 'delivery_method', 'delivery_address',
                'delivery_fee', 'delivery_scheduled_at', 'delivery_status', 'payment_preference', 'total_confirmed_at',
            ]);
        });
    }
};
