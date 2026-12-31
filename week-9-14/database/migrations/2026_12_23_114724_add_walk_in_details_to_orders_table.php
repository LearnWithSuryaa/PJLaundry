<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $mysql = in_array(Schema::getConnection()->getDriverName(), ['mysql', 'mariadb'], true);
        if ($mysql) {
            Schema::table('orders', fn (Blueprint $table) => $table->dropForeign(['user_id']));
        }

        Schema::table('orders', function (Blueprint $table): void {
            $table->foreignId('user_id')->nullable()->change();
            $table->string('order_source', 20)->default('online');
            $table->string('walk_in_name')->nullable();
            $table->string('walk_in_phone', 30)->nullable();
        });

        if ($mysql) {
            Schema::table('orders', fn (Blueprint $table) => $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete());
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::table('orders')->whereNull('user_id')->exists()) {
            throw new RuntimeException('Pesanan outlet tanpa akun harus dipertahankan sebelum rollback.');
        }

        $mysql = in_array(Schema::getConnection()->getDriverName(), ['mysql', 'mariadb'], true);
        if ($mysql) {
            Schema::table('orders', fn (Blueprint $table) => $table->dropForeign(['user_id']));
        }
        Schema::table('orders', function (Blueprint $table): void {
            $table->foreignId('user_id')->nullable(false)->change();
            $table->dropColumn(['order_source', 'walk_in_name', 'walk_in_phone']);
        });
        if ($mysql) {
            Schema::table('orders', fn (Blueprint $table) => $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete());
        }
    }
};
