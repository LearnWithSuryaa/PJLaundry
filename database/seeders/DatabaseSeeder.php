<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::query()->updateOrCreate([
            'email' => 'admin@pjlaundry.id',
        ], [
            'name' => 'Admin PJ Laundry',
            'phone' => '08113001001',
            'address' => 'Jl. Diponegoro No. 18, Bojonegoro Kota',
            'password' => Hash::make('Admin1234!'),
            'role' => 'admin',
            'outlet' => 'Bojonegoro Kota',
            'is_active' => true,
        ]);

        $cashier = User::query()->updateOrCreate([
            'email' => 'kasir@pjlaundry.id',
        ], [
            'name' => 'Kasir Bojonegoro Kota',
            'phone' => '08113002002',
            'address' => 'Jl. Diponegoro No. 18, Bojonegoro Kota',
            'password' => Hash::make('Kasir1234!'),
            'role' => 'cashier',
            'outlet' => 'Bojonegoro Kota',
            'is_active' => true,
        ]);

        User::query()->updateOrCreate([
            'email' => 'balen@pjlaundry.id',
        ], [
            'name' => 'Staf Cabang Balen',
            'phone' => '08113003003',
            'address' => 'Jl. Raya Balen No. 45, Kec. Balen',
            'password' => Hash::make('Kasir1234!'),
            'role' => 'cashier',
            'outlet' => 'Cabang Balen',
            'is_active' => true,
        ]);

        $demoUser = User::query()->updateOrCreate([
            'email' => 'user@pjlaundry.id',
        ], [
            'name' => 'Budi Santoso',
            'phone' => '081234567890',
            'address' => 'Jl. Diponegoro No. 18, Bojonegoro Kota',
            'password' => Hash::make('User1234!'),
            'role' => 'customer',
            'is_active' => true,
        ]);

        $siti = User::query()->updateOrCreate([
            'email' => 'siti@pjlaundry.id',
        ], [
            'name' => 'Siti Rahmawati',
            'phone' => '085612340011',
            'address' => 'Jl. Panglima Sudirman No. 42, Bojonegoro',
            'password' => Hash::make('User1234!'),
            'role' => 'customer',
            'is_active' => true,
        ]);

        $andi = User::query()->updateOrCreate([
            'email' => 'andi@pjlaundry.id',
        ], [
            'name' => 'Andi Pratama',
            'phone' => '082144556677',
            'address' => 'Perum Balen Permai Blok B-4, Balen',
            'password' => Hash::make('User1234!'),
            'role' => 'customer',
            'is_active' => true,
        ]);

        $services = [
            ['regular', 'Cuci Reguler', 'Layanan Kiloan', 'Pilihan kiloan untuk kebutuhan laundry sehari-hari.', 6000, 'kg', 'weight', '1-2 hari', [], true],
            ['express', 'Cuci Express', 'Layanan Kiloan', 'Layanan kiloan untuk cucian yang perlu selesai lebih cepat.', 12000, 'kg', 'weight', '3-5 jam', ['Minimum pemesanan 3 kg.'], true],
            ['premium', 'Cuci Premium', 'Layanan Kiloan', 'Laundry sehari-hari dengan nilai tambah pada perawatan dan finishing.', 10000, 'kg', 'weight', '1-2 hari', ['Menggunakan deterjen premium.', 'Menggunakan pewangi eksklusif.', 'Pengemasan rapi.'], true],
            ['shirt', 'Kemeja / Kaos', 'Layanan Satuan', 'Kemeja dan kaos diproses sebagai layanan satuan.', 5000, 'pcs', 'piece', '1 hari', [], true],
            ['dress', 'Dress / Gaun', 'Layanan Satuan', 'Gaun mendapat penanganan untuk bahan halus.', 15000, 'pcs', 'piece', '1-2 hari', ['Penanganan bahan halus.'], true],
            ['blazer', 'Jas / Blazer', 'Layanan Satuan', 'Tersedia dry cleaning atau cuci manual.', 30000, 'pcs', 'piece', '2-3 hari', [], true],
            ['bedding', 'Sprei / Selimut', 'Layanan Satuan', 'Sprei dan selimut dihitung per potong.', 20000, 'pcs', 'piece', '1-2 hari', [], true],
            ['small-carpet', 'Karpet Kecil (s.d. 1m²)', 'Karpet & Sepatu', 'Karpet hingga 1 m² dikerjakan secara manual.', 20000, 'pcs', 'piece', '2-3 hari', [], true],
            ['large-carpet', 'Karpet Besar (>1m²)', 'Karpet & Sepatu', 'Karpet lebih dari 1 m² dihitung per meter persegi.', 15000, 'm²', 'area', '3-5 hari', [], true],
            ['regular-shoes', 'Sepatu Biasa', 'Karpet & Sepatu', 'Layanan untuk sepatu biasa.', 20000, 'pasang', 'pair', '1-2 hari', [], true],
            ['premium-shoes', 'Sepatu Kulit / Premium', 'Karpet & Sepatu', 'Penanganan khusus untuk sepatu kulit atau premium.', 40000, 'pasang', 'pair', '2-3 hari', [], true],
            ['pickup', 'Antar-Jemput', 'Antar-Jemput', 'Layanan antar-jemput sesuai radius dan jadwal.', 5000, 'perjalanan', 'piece', 'Sesuai radius & jadwal', [], false],
        ];

        $services = collect($services)->map(fn (array $service): array => [
            'service_key' => $service[0],
            'name' => $service[1],
            'category' => $service[2],
            'description' => $service[3],
            'features' => json_encode($service[8]),
            'price' => $service[4],
            'unit' => $service[5],
            'quantity_type' => $service[6],
            'estimate' => $service[7],
            'calculatable' => $service[9],
            'is_active' => true,
        ]);

        Service::query()->whereNull('service_key')->delete();

        Service::upsert($services->all(), ['service_key'], [
            'name', 'category', 'description', 'features', 'price', 'unit',
            'quantity_type', 'estimate', 'calculatable', 'is_active', 'updated_at',
        ]);

        $demoOrders = [
            [
                'order_number' => 'PJL-DEMO-0001',
                'user_id' => $demoUser->id,
                'outlet' => 'Bojonegoro Kota',
                'requested_items' => [['service_key' => 'regular', 'quantity' => 4], ['service_key' => 'shirt', 'quantity' => 2]],
                'pickup_requested' => true,
                'pickup_address' => 'Jl. Diponegoro No. 18, Bojonegoro Kota',
                'delivery_method' => 'courier',
                'delivery_address' => 'Jl. Diponegoro No. 18, Bojonegoro Kota',
                'delivery_fee' => 5000,
                'delivery_status' => 'delivered',
                'pickup_status' => 'collected',
                'status' => 'completed',
                'payment_preference' => 'qris',
                'order_source' => 'online',
                'notes' => 'Pewangi lavender, pisahkan baju putih.',
                'payment' => ['method' => 'qris', 'recorder_id' => $cashier->id],
            ],
            [
                'order_number' => 'PJL-DEMO-0002',
                'user_id' => $demoUser->id,
                'outlet' => 'Bojonegoro Kota',
                'requested_items' => [['service_key' => 'express', 'quantity' => 3]],
                'pickup_requested' => true,
                'pickup_address' => 'Jl. Diponegoro No. 18, Bojonegoro Kota',
                'delivery_method' => 'courier',
                'delivery_address' => 'Jl. Diponegoro No. 18, Bojonegoro Kota',
                'delivery_fee' => 5000,
                'delivery_status' => 'scheduled',
                'pickup_status' => 'collected',
                'status' => 'processing',
                'payment_preference' => 'transfer',
                'order_source' => 'online',
                'notes' => 'Butuh sore ini jam 17.00 WIB.',
                'payment' => null,
            ],
            [
                'order_number' => 'PJL-DEMO-0003',
                'user_id' => $demoUser->id,
                'outlet' => 'Cabang Balen',
                'requested_items' => [['service_key' => 'regular-shoes', 'quantity' => 2]],
                'pickup_requested' => false,
                'pickup_address' => null,
                'delivery_method' => 'pickup',
                'delivery_address' => null,
                'delivery_fee' => 0,
                'delivery_status' => 'not_required',
                'pickup_status' => 'not_required',
                'status' => 'pending',
                'payment_preference' => 'cash',
                'order_source' => 'online',
                'notes' => 'Sepatu olahraga putih.',
                'payment' => null,
            ],
            [
                'order_number' => 'PJL-DEMO-0004',
                'user_id' => $siti->id,
                'outlet' => 'Bojonegoro Kota',
                'requested_items' => [['service_key' => 'premium', 'quantity' => 5], ['service_key' => 'dress', 'quantity' => 1]],
                'pickup_requested' => true,
                'pickup_address' => 'Jl. Panglima Sudirman No. 42, Bojonegoro',
                'delivery_method' => 'courier',
                'delivery_address' => 'Jl. Panglima Sudirman No. 42, Bojonegoro',
                'delivery_fee' => 5000,
                'delivery_status' => 'pending',
                'pickup_status' => 'collected',
                'status' => 'ready',
                'payment_preference' => 'qris',
                'order_source' => 'online',
                'notes' => 'Gunakan hanger untuk gaun.',
                'payment' => ['method' => 'qris', 'recorder_id' => $admin->id],
            ],
            [
                'order_number' => 'PJL-DEMO-0005',
                'user_id' => $andi->id,
                'outlet' => 'Cabang Balen',
                'requested_items' => [['service_key' => 'small-carpet', 'quantity' => 2], ['service_key' => 'bedding', 'quantity' => 2]],
                'pickup_requested' => false,
                'pickup_address' => null,
                'delivery_method' => 'pickup',
                'delivery_address' => null,
                'delivery_fee' => 0,
                'delivery_status' => 'not_required',
                'pickup_status' => 'not_required',
                'status' => 'confirmed',
                'payment_preference' => 'transfer',
                'order_source' => 'online',
                'notes' => null,
                'payment' => null,
            ],
            [
                'order_number' => 'PJL-DEMO-0006',
                'user_id' => null,
                'outlet' => 'Bojonegoro Kota',
                'requested_items' => [['service_key' => 'regular', 'quantity' => 3.5]],
                'pickup_requested' => false,
                'pickup_address' => null,
                'delivery_method' => 'pickup',
                'delivery_address' => null,
                'delivery_fee' => 0,
                'delivery_status' => 'not_required',
                'pickup_status' => 'not_required',
                'status' => 'completed',
                'payment_preference' => 'cash',
                'order_source' => 'walk_in',
                'walk_in_name' => 'Pak Hendro (Walk-in)',
                'walk_in_phone' => '081355667788',
                'notes' => 'Datang langsung ke kasir.',
                'payment' => ['method' => 'cash', 'recorder_id' => $cashier->id],
            ],
            [
                'order_number' => 'PJL-DEMO-0007',
                'user_id' => null,
                'outlet' => 'Bojonegoro Kota',
                'requested_items' => [['service_key' => 'blazer', 'quantity' => 1], ['service_key' => 'shirt', 'quantity' => 3]],
                'pickup_requested' => false,
                'pickup_address' => null,
                'delivery_method' => 'pickup',
                'delivery_address' => null,
                'delivery_fee' => 0,
                'delivery_status' => 'not_required',
                'pickup_status' => 'not_required',
                'status' => 'ready',
                'payment_preference' => 'qris',
                'order_source' => 'walk_in',
                'walk_in_name' => 'Ibu Dewi (Walk-in)',
                'walk_in_phone' => '085788990011',
                'notes' => 'Setrika uap rapi.',
                'payment' => ['method' => 'qris', 'recorder_id' => $cashier->id],
            ],
            [
                'order_number' => 'PJL-DEMO-0008',
                'user_id' => $siti->id,
                'outlet' => 'Cabang Kapas',
                'requested_items' => [['service_key' => 'premium-shoes', 'quantity' => 1]],
                'pickup_requested' => false,
                'pickup_address' => null,
                'delivery_method' => 'pickup',
                'delivery_address' => null,
                'delivery_fee' => 0,
                'delivery_status' => 'not_required',
                'pickup_status' => 'not_required',
                'status' => 'completed',
                'payment_preference' => 'transfer',
                'order_source' => 'online',
                'notes' => 'Sepatu kulit cokelat.',
                'payment' => ['method' => 'transfer', 'recorder_id' => $admin->id],
            ],
        ];

        foreach ($demoOrders as $row) {
            $priced = Order::priceItems($row['requested_items']);
            $totalPrice = $priced['subtotal'] + $row['delivery_fee'];

            $order = Order::query()->updateOrCreate([
                'order_number' => $row['order_number'],
            ], [
                'user_id' => $row['user_id'],
                'outlet' => $row['outlet'],
                'items' => $priced['items'],
                'pickup_requested' => $row['pickup_requested'],
                'pickup_address' => $row['pickup_address'],
                'delivery_method' => $row['delivery_method'],
                'delivery_address' => $row['delivery_address'],
                'delivery_fee' => $row['delivery_fee'],
                'delivery_status' => $row['delivery_status'],
                'pickup_status' => $row['pickup_status'],
                'total_price' => $totalPrice,
                'total_confirmed_at' => in_array($row['status'], ['confirmed', 'processing', 'ready', 'completed'], true) ? now() : null,
                'status' => $row['status'],
                'payment_preference' => $row['payment_preference'],
                'order_source' => $row['order_source'],
                'walk_in_name' => $row['walk_in_name'] ?? null,
                'walk_in_phone' => $row['walk_in_phone'] ?? null,
                'notes' => $row['notes'],
            ]);

            if ($row['payment'] !== null) {
                Payment::query()->updateOrCreate([
                    'order_id' => $order->id,
                ], [
                    'recorded_by' => $row['payment']['recorder_id'],
                    'method' => $row['payment']['method'],
                    'amount' => $totalPrice,
                    'amount_received' => $totalPrice,
                    'change_amount' => 0,
                    'paid_at' => now(),
                ]);
            }
        }
    }
}
