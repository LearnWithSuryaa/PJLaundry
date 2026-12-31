<?php

namespace App\Providers;

use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if ($this->app->isProduction()) {
            $origin = (string) config('app.url');

            URL::useOrigin($origin);
            URL::forceScheme(parse_url($origin, PHP_URL_SCHEME) ?: 'https');
        }
    }
}
