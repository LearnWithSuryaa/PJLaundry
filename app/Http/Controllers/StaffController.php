<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class StaffController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $this->validatedData($request);
        User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password' => $data['password'],
            'role' => $data['role'],
            'outlet' => $data['role'] === 'cashier' ? $data['outlet'] : null,
            'is_active' => $data['is_active'],
        ]);

        return $this->backToStaff('Akun staf berhasil ditambahkan.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        abort_unless(in_array($user->role, ['admin', 'cashier'], true), 404);
        $data = $this->validatedData($request, $user);
        $isCurrentAdmin = $user->role === 'admin' && $user->is_active;
        $willRemainAdmin = $data['role'] === 'admin' && $data['is_active'];

        if ($isCurrentAdmin && ! $willRemainAdmin && User::query()->where('role', 'admin')->where('is_active', true)->count() <= 1) {
            throw ValidationException::withMessages(['role' => 'Minimal satu akun admin aktif harus dipertahankan.']);
        }

        $user->update([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'role' => $data['role'],
            'outlet' => $data['role'] === 'cashier' ? $data['outlet'] : null,
            'is_active' => $data['is_active'],
            ...(! empty($data['password']) ? ['password' => Hash::make($data['password'])] : []),
        ]);

        return $this->backToStaff('Akun staf berhasil diperbarui.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        abort_unless(in_array($user->role, ['admin', 'cashier'], true), 404);
        if ($user->is($request->user())) {
            throw ValidationException::withMessages(['staff' => 'Akun yang sedang digunakan tidak dapat dinonaktifkan.']);
        }
        if ($user->role === 'admin' && $user->is_active
            && User::query()->where('role', 'admin')->where('is_active', true)->count() <= 1) {
            throw ValidationException::withMessages(['staff' => 'Minimal satu akun admin aktif harus dipertahankan.']);
        }

        $user->update(['is_active' => false]);

        return $this->backToStaff('Akun staf dinonaktifkan.');
    }

    /** @return array{name: string, email: string, phone?: ?string, password?: string, role: string, outlet?: ?string, is_active: bool} */
    private function validatedData(Request $request, ?User $user = null): array
    {
        $outlets = collect(config('pj_laundry.outlets', []))->where('is_active', true)->pluck('name')->all();

        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user?->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => [$user ? 'nullable' : 'required', 'string', 'min:8', 'max:255'],
            'role' => ['required', 'string', Rule::in(['admin', 'cashier'])],
            'outlet' => ['required_if:role,cashier', 'nullable', 'string', Rule::in($outlets)],
            'is_active' => ['required', 'boolean'],
        ]);
    }

    private function backToStaff(string $message): RedirectResponse
    {
        return redirect()->route('admin.orders.index', ['workspace' => 'admin', 'tab' => 'staff'])
            ->with('status', $message);
    }
}
