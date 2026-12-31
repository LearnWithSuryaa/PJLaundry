<!doctype html>
<html lang="id">
<head>
    @include('public.partials.favicon')
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#e6f4fe">
    <meta name="description" content="{{ $description ?: 'Informasi layanan ' . $service->name . ' di PJ Laundry Bojonegoro.' }}">
    <link rel="canonical" href="{{ $canonicalUrl }}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="{{ $service->name }} | PJ Laundry Bojonegoro">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:url" content="{{ $canonicalUrl }}">
    <title>{{ $service->name }} | PJ Laundry Bojonegoro</title>
    @vite('resources/css/app.css')
</head>
<body class="fresh-mesh-bg relative min-h-screen text-ink">
    <div class="pointer-events-none fixed inset-0 overflow-hidden select-none" aria-hidden="true">
        <span class="soap-bubble" style="width:128px;height:128px;top:7%;right:6%;opacity:0.65;animation-duration:12s;"></span>
        <span class="soap-bubble hidden sm:block" style="width:74px;height:74px;bottom:14%;left:5%;opacity:0.55;animation-duration:10.5s;animation-delay:-3s;"></span>
        <span class="soap-bubble hidden sm:block" style="width:48px;height:48px;top:38%;right:14%;opacity:0.5;animation-duration:9.5s;animation-delay:-1.5s;"></span>
    </div>

    <header class="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <nav aria-label="Navigasi utama" class="glass-nav mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 rounded-2xl px-4 sm:rounded-full sm:px-6">
            <a href="{{ route('home') }}" class="flex min-h-11 items-center gap-2.5 text-sm font-semibold text-ink no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]">
                <img src="{{ $profile['logo_url'] }}" alt="Logo PJ Laundry" width="40" height="40" class="h-10 w-10 object-contain">
                <span class="tracking-wide">PJ <strong class="font-bold text-[#0369a1]">LAUNDRY</strong></span>
            </a>
            <div class="flex items-center gap-2">
                <a href="{{ route('home') }}#layanan" class="btn-fresh-secondary inline-flex min-h-11 items-center rounded-full px-4 py-2 text-xs font-bold no-underline sm:text-sm">
                    Semua layanan
                </a>
                <a href="{{ route('order') }}" class="btn-fresh-primary hidden min-h-11 items-center rounded-full px-4 py-2 text-xs font-bold no-underline sm:inline-flex sm:text-sm">
                    Pesan Online
                </a>
            </div>
        </nav>
    </header>

    <main class="relative z-10 mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="Jejak halaman" class="glass-badge mb-6 inline-flex flex-wrap items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-muted">
            <a href="{{ route('home') }}" class="text-[#0369a1] no-underline hover:underline">Beranda</a>
            <span aria-hidden="true">/</span>
            <a href="{{ route('home') }}#layanan" class="text-[#0369a1] no-underline hover:underline">Layanan</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page" class="font-bold text-ink">{{ $service->name }}</span>
        </nav>

        <article class="glass-panel glass-sheen rounded-3xl p-6 sm:p-10">
            <span class="inline-block rounded-full border border-sky-200/80 bg-sky-50/90 px-3.5 py-1 text-[0.7rem] font-bold tracking-wider uppercase text-[#0369a1]">
                {{ $service->category }}
            </span>

            <h1 class="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
                {{ $service->name }}
            </h1>

            <p class="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                {{ $service->description }}
            </p>

            <dl class="mt-7 grid gap-4 sm:grid-cols-2">
                <div class="rounded-2xl border border-sky-200/80 bg-sky-50/75 p-4">
                    <dt class="text-xs font-bold tracking-wider uppercase text-muted">Harga layanan</dt>
                    <dd class="mt-1 font-display text-2xl font-semibold tabular-nums text-[#0369a1]">
                        Rp {{ number_format($service->price, 0, ',', '.') }}
                        <span class="font-sans text-xs font-semibold text-muted">/ {{ $service->unit }}</span>
                    </dd>
                </div>
                <div class="rounded-2xl border border-amber-200/80 bg-amber-50/75 p-4">
                    <dt class="text-xs font-bold tracking-wider uppercase text-muted">Estimasi pengerjaan</dt>
                    <dd class="mt-1 font-display text-2xl font-semibold text-ink">
                        {{ $service->estimate }}
                    </dd>
                </div>
            </dl>

            @if ($service->features)
                <section class="mt-7 border-t border-ink/10 pt-6">
                    <h2 class="font-display text-xl font-semibold text-ink">Rincian layanan</h2>
                    <ul class="mt-3 grid gap-2.5">
                        @foreach ($service->features as $feature)
                            <li class="flex items-start gap-2.5 rounded-xl border border-ink/8 bg-white/75 px-4 py-2.5 text-sm leading-relaxed text-ink">
                                <span class="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#0284c7]" aria-hidden="true"></span>
                                <span>{{ $feature }}</span>
                            </li>
                        @endforeach
                    </ul>
                </section>
            @endif

            <div class="mt-8 flex flex-wrap gap-3 border-t border-ink/10 pt-6">
                <a href="{{ route('order') }}" class="btn-fresh-primary tactile-press inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0284c7]">
                    Pesan Online Sekarang
                </a>
                <a href="{{ $profile['whatsapp_url'] }}" target="_blank" rel="noopener noreferrer" class="btn-fresh-secondary tactile-press inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 text-sm font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#0284c7]">
                    Tanya melalui WhatsApp
                </a>
            </div>
        </article>
    </main>

    <footer class="fresh-deep-mesh relative z-10 mt-12 px-4 py-8 text-white sm:px-6">
        <div class="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
            <div>
                <p class="font-display text-lg font-semibold">PJ Laundry</p>
                <address class="mt-1 text-sm not-italic text-sky-100/85">{{ $profile['address'] }}</address>
            </div>
            <a href="{{ route('home') }}" class="inline-flex min-h-11 items-center rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white no-underline transition hover:bg-white/20">
                Kembali ke Beranda
            </a>
        </div>
    </footer>
</body>
</html>
