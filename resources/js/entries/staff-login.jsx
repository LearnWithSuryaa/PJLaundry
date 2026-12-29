import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { csrfToken } from '../lib/workspace.js';
import '../../css/app.css';

function StaffLogin({ config }) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <main className="fresh-mesh-bg flex min-h-screen flex-col items-center justify-center px-4 py-12 text-ink">
            <div className="w-full max-w-md">
                <a
                    href={config.home}
                    className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/12 bg-white/90 px-4 py-2 text-xs font-bold text-ink no-underline transition hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                >
                    <ArrowLeft className="h-4 w-4 text-[#0369a1]" aria-hidden="true" />
                    <span>Kembali ke beranda</span>
                </a>

                <section className="rounded-3xl border border-ink/10 bg-white/92 p-7 shadow-[0_18px_42px_-18px_rgba(13,34,51,0.18)] backdrop-blur-sm sm:p-8">
                    <div className="mb-7 text-center">
                        <div className="mx-auto mb-3.5 flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-100 bg-sky-50/70 p-2">
                            <img
                                className="h-12 w-12 object-contain"
                                src={config.logo}
                                alt="Logo PJ Laundry"
                                width="48"
                                height="48"
                            />
                        </div>
                        <span className="inline-block rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-[0.7rem] font-bold tracking-wider uppercase text-[#0369a1]">
                            Panel Operasional
                        </span>
                        <h1 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
                            Masuk Admin &amp; Kasir
                        </h1>
                        <p className="mt-1.5 text-sm text-muted">
                            Gunakan akun staf PJ Laundry untuk mengelola antrean, pembayaran, dan layanan.
                        </p>
                    </div>

                    {config.errors.length > 0 && (
                        <div
                            role="alert"
                            className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
                        >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{config.errors[0]}</span>
                        </div>
                    )}

                    <form method="POST" action={config.action} className="grid gap-4">
                        <input type="hidden" name="_token" value={csrfToken()} />

                        <label className="grid gap-1.5 text-sm font-semibold text-ink">
                            <span>Email staf</span>
                            <input
                                className="min-h-12 w-full rounded-xl border border-ink/18 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                type="email"
                                name="email"
                                defaultValue={config.email}
                                placeholder="admin@pjlaundry.test"
                                autoComplete="username"
                                required
                            />
                        </label>

                        <label className="grid gap-1.5 text-sm font-semibold text-ink">
                            <span>Kata sandi</span>
                            <div className="relative">
                                <input
                                    className="min-h-12 w-full rounded-xl border border-ink/18 bg-white px-3.5 py-2.5 pr-12 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Masukkan kata sandi"
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                                    aria-pressed={showPassword}
                                    className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-sky-50 hover:text-ink"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                                    ) : (
                                        <Eye className="h-4 w-4" aria-hidden="true" />
                                    )}
                                </button>
                            </div>
                        </label>

                        <button
                            className="btn-fresh-primary tactile-press mt-2 min-h-12 rounded-xl px-4 py-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0284c7]"
                            type="submit"
                        >
                            Masuk ke Workspace
                        </button>
                    </form>
                </section>
            </div>
        </main>
    );
}

const root = document.getElementById('pj-staff-login-root');
if (root) createRoot(root).render(<StaffLogin config={JSON.parse(root.dataset.config)} />);
