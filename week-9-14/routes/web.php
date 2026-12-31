<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\LaundryController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\StaffController;
use App\Http\Middleware\EnsureUserIsAdmin;
use App\Http\Middleware\EnsureUserIsStaff;
use Illuminate\Support\Facades\Route;

Route::get('/', [LaundryController::class, 'index'])->name('home');
Route::get('/layanan/{service:service_key}', [LaundryController::class, 'servicePage'])->name('public.services.show');
Route::get('/sitemap.xml', [LaundryController::class, 'sitemap'])->name('sitemap');
Route::get('/robots.txt', [LaundryController::class, 'robots'])->name('robots');

Route::get('/admin/login', [AdminController::class, 'loginPage'])->name('admin.login');
Route::post('/admin/login', [AdminController::class, 'login'])->middleware('throttle:5,1')->name('admin.login.store');
Route::middleware(['auth', EnsureUserIsStaff::class])->prefix('admin')->group(function (): void {
    Route::post('/logout', [AdminController::class, 'logout'])->name('admin.logout');
    Route::get('/orders', [AdminController::class, 'orders'])->name('admin.orders.index');
    Route::post('/orders/walk-in', [AdminController::class, 'storeWalkIn'])->name('admin.orders.walk-in');
    Route::patch('/orders/{order}', [AdminController::class, 'updateOrder'])->name('admin.orders.update');
    Route::patch('/orders/{order}/delivery', [AdminController::class, 'updateDelivery'])->name('admin.orders.delivery');
    Route::patch('/orders/{order}/pickup', [AdminController::class, 'updatePickup'])->name('admin.orders.pickup');
    Route::patch('/orders/{order}/total', [AdminController::class, 'confirmTotal'])->name('admin.orders.total');
    Route::post('/orders/{order}/payments', [PaymentController::class, 'store'])->name('admin.payments.store');
    Route::post('/orders/{order}/refund', [PaymentController::class, 'refund'])->name('admin.payments.refund');
    Route::get('/orders/{order}/receipt', [PaymentController::class, 'receipt'])->name('admin.payments.receipt');
    Route::get('/payments/summary', [PaymentController::class, 'summary'])->name('admin.payments.summary');
    Route::middleware(EnsureUserIsAdmin::class)->group(function (): void {
        Route::resource('services', ServiceController::class);
        Route::post('/staff', [StaffController::class, 'store'])->name('admin.staff.store');
        Route::patch('/staff/{user}', [StaffController::class, 'update'])->name('admin.staff.update');
        Route::delete('/staff/{user}', [StaffController::class, 'destroy'])->name('admin.staff.destroy');
    });
});

Route::get('/login', [LaundryController::class, 'loginPage'])->name('login');
Route::get('/pesan', [LaundryController::class, 'orderPage'])->name('order');

Route::get('/assets/pj-laundry-logo', function () {
    return response()->file(public_path('pj-laundry-logo.webp'));
})->name('assets.pj-laundry-logo');
