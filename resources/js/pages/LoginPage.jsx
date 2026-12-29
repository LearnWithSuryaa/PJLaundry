import { useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { saveAuth } from '../lib/auth.js';
import SoapBubbles from '../components/SoapBubbles.jsx';

/**
 * Halaman Login PJ Laundry.
 * Mendukung mode login dan daftar (register).
 *
 * @param {{ onLoginSuccess: (user: object) => void, logoUrl: string, initialNotice?: string }} props
 */
function LoginPage({ onLoginSuccess, logoUrl, initialNotice = '' }) {
    const [mode, setMode] = useState('login');
    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState(initialNotice);
    const [isSubmitting, setIsSubmitting] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setGeneralError('');
        setErrors({});
        setIsSubmitting(true);

        const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
        const body =
            mode === 'login'
                ? { email: form.email, password: form.password }
                : {
                      name: form.name,
                      email: form.email,
                      phone: form.phone || undefined,
                      password: form.password,
                      password_confirmation: form.password_confirmation,
                  };

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 422 && data.errors) {
                    const fieldErrors = Object.fromEntries(
                        Object.entries(data.errors).map(([field, messages]) => [
                            field,
                            messages[0],
                        ]),
                    );
                    setErrors(fieldErrors);
                } else {
                    setGeneralError(data.message || 'Terjadi kesalahan. Silakan coba lagi.');
                }
                return;
            }

            saveAuth(data.token, data.user);
            onLoginSuccess(data.user);
        } catch {
            setGeneralError('Gagal terhubung ke server. Periksa koneksi internet Anda.');
        } finally {
            setIsSubmitting(false);
        }
    }

    function selectMode(nextMode) {
        setMode(nextMode);
        setErrors({});
        setGeneralError('');
        setShowPassword(false);
        setShowConfirmPassword(false);
    }

    const inputBaseClass =
        'min-h-12 w-full rounded-xl border bg-white/85 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0284c7]';

    return (
        <div className="fresh-mesh-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10">
            <SoapBubbles variant="auth" />

            <div className="relative z-10 w-full max-w-md">
                <a
                    href="/"
                    className="glass-badge mb-5 inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-ink no-underline transition hover:bg-white/95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                >
                    <ArrowLeft className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
                    <span>Kembali ke beranda</span>
                </a>

                <div className="glass-panel rounded-3xl p-6 sm:p-8">
                    {/* Header kartu */}
                    <div className="mb-6 text-center">
                        {logoUrl && (
                            <div className="mx-auto mb-3.5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 p-2 shadow-xs">
                                <img
                                    className="h-12 w-12 object-contain"
                                    src={logoUrl}
                                    alt="Logo PJ Laundry"
                                    width="48"
                                    height="48"
                                />
                            </div>
                        )}
                        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                            {mode === 'login' ? 'Masuk ke akun' : 'Daftar akun baru'}
                        </h1>
                        <p className="mt-1.5 text-sm text-muted">
                            {mode === 'login'
                                ? 'Masuk untuk memesan laundry dan memantau status cucian.'
                                : 'Buat akun PJ Laundry untuk mulai memesan secara online.'}
                        </p>
                    </div>

                    {/* Mode switcher */}
                    <div
                        className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-sky-100/70 p-1"
                        role="tablist"
                        aria-label="Pilih mode autentikasi"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'login'}
                            onClick={() => selectMode('login')}
                            className={`min-h-11 rounded-xl text-sm font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                                mode === 'login'
                                    ? 'bg-white text-[#0369a1] shadow-xs'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            Masuk
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'register'}
                            onClick={() => selectMode('register')}
                            className={`min-h-11 rounded-xl text-sm font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7] ${
                                mode === 'register'
                                    ? 'bg-white text-[#0369a1] shadow-xs'
                                    : 'text-muted hover:text-ink'
                            }`}
                        >
                            Daftar
                        </button>
                    </div>

                    {/* Error umum */}
                    {generalError && (
                        <div
                            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-800"
                            role="alert"
                        >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{generalError}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="flex flex-col gap-4">
                            {mode === 'register' && (
                                <div>
                                    <label
                                        htmlFor="login-name"
                                        className="mb-1.5 block text-sm font-semibold text-ink"
                                    >
                                        Nama lengkap
                                    </label>
                                    <input
                                        id="login-name"
                                        type="text"
                                        name="name"
                                        autoComplete="name"
                                        className={`${inputBaseClass} ${
                                            errors.name ? 'border-rose-400' : 'border-ink/15'
                                        }`}
                                        placeholder="Nama lengkap Anda"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                    />
                                    {errors.name && (
                                        <p className="mt-1.5 text-xs font-medium text-rose-700">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="login-email"
                                    className="mb-1.5 block text-sm font-semibold text-ink"
                                >
                                    Email
                                </label>
                                <input
                                    id="login-email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    className={`${inputBaseClass} ${
                                        errors.email ? 'border-rose-400' : 'border-ink/15'
                                    }`}
                                    placeholder="email@contoh.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                />
                                {errors.email && (
                                    <p className="mt-1.5 text-xs font-medium text-rose-700">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            {mode === 'register' && (
                                <div>
                                    <label
                                        htmlFor="login-phone"
                                        className="mb-1.5 block text-sm font-semibold text-ink"
                                    >
                                        No. HP{' '}
                                        <span className="font-normal text-muted">(opsional)</span>
                                    </label>
                                    <input
                                        id="login-phone"
                                        type="tel"
                                        name="phone"
                                        autoComplete="tel"
                                        className={`${inputBaseClass} ${
                                            errors.phone ? 'border-rose-400' : 'border-ink/15'
                                        }`}
                                        placeholder="08xx-xxxx-xxxx"
                                        value={form.phone}
                                        onChange={handleChange}
                                    />
                                    {errors.phone && (
                                        <p className="mt-1.5 text-xs font-medium text-rose-700">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="login-password"
                                    className="mb-1.5 block text-sm font-semibold text-ink"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        id="login-password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        autoComplete={
                                            mode === 'login' ? 'current-password' : 'new-password'
                                        }
                                        className={`${inputBaseClass} pr-12 ${
                                            errors.password ? 'border-rose-400' : 'border-ink/15'
                                        }`}
                                        placeholder={
                                            mode === 'register'
                                                ? 'Minimal 8 karakter'
                                                : 'Masukkan password'
                                        }
                                        value={form.password}
                                        onChange={handleChange}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={
                                            showPassword
                                                ? 'Sembunyikan password'
                                                : 'Lihat password'
                                        }
                                        aria-pressed={showPassword}
                                        className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-sky-50 hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0284c7]"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                                        ) : (
                                            <Eye className="h-4 w-4" aria-hidden="true" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-1.5 text-xs font-medium text-rose-700">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {mode === 'register' && (
                                <div>
                                    <label
                                        htmlFor="login-confirm"
                                        className="mb-1.5 block text-sm font-semibold text-ink"
                                    >
                                        Konfirmasi password
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="login-confirm"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            name="password_confirmation"
                                            autoComplete="new-password"
                                            className={`${inputBaseClass} pr-12 ${
                                                errors.password_confirmation
                                                    ? 'border-rose-400'
                                                    : 'border-ink/15'
                                            }`}
                                            placeholder="Ulangi password"
                                            value={form.password_confirmation}
                                            onChange={handleChange}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword((prev) => !prev)
                                            }
                                            aria-label={
                                                showConfirmPassword
                                                    ? 'Sembunyikan konfirmasi password'
                                                    : 'Lihat konfirmasi password'
                                            }
                                            aria-pressed={showConfirmPassword}
                                            className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-sky-50 hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0284c7]"
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff className="h-4 w-4" aria-hidden="true" />
                                            ) : (
                                                <Eye className="h-4 w-4" aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password_confirmation && (
                                        <p className="mt-1.5 text-xs font-medium text-rose-700">
                                            {errors.password_confirmation}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-fresh-primary mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0284c7] disabled:cursor-not-allowed disabled:opacity-65"
                        >
                            {isSubmitting && (
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            )}
                            <span>
                                {isSubmitting
                                    ? 'Memproses...'
                                    : mode === 'login'
                                      ? 'Masuk'
                                      : 'Daftar sekarang'}
                            </span>
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-muted">
                        {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
                        <button
                            type="button"
                            className="min-h-11 px-1 font-bold text-[#0369a1] underline underline-offset-4 hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                            onClick={() => selectMode(mode === 'login' ? 'register' : 'login')}
                        >
                            {mode === 'login' ? 'Daftar di sini' : 'Masuk'}
                        </button>
                    </p>

                    <div className="mt-4 border-t border-ink/10 pt-4 text-center">
                        <a
                            href="/admin/login"
                            className="text-xs font-semibold text-muted underline decoration-ink/25 underline-offset-4 transition hover:text-[#0369a1]"
                        >
                            Masuk sebagai Admin / Staf
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
