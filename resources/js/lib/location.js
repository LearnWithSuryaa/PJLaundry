/**
 * Ambil lokasi GPS pengguna saat ini melalui browser Geolocation API,
 * lalu coba ubah menjadi alamat terbaca (OpenStreetMap Nominatim) + link Google Maps.
 *
 * @returns {Promise<{ address: string, lat: number, lng: number, mapsUrl: string }>}
 */
export function getCurrentLocationAddress() {
    return new Promise((resolve, reject) => {
        if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
            reject(new Error('Browser Anda tidak mendukung fitur lokasi GPS.'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = Number(position.coords.latitude.toFixed(6));
                const lng = Number(position.coords.longitude.toFixed(6));
                const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;

                let readableAddress = '';
                try {
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=id`,
                        { headers: { Accept: 'application/json' } },
                    );
                    if (response.ok) {
                        const data = await response.json();
                        if (data?.display_name) {
                            readableAddress = data.display_name;
                        }
                    }
                } catch {
                    // Fallback ke koordinat + link Google Maps bila offline/diblokir
                }

                const formatted = readableAddress
                    ? `${readableAddress}\nPin Maps: ${mapsUrl}`
                    : `Koordinat GPS: ${lat}, ${lng}\nPin Maps: ${mapsUrl}`;

                resolve({ address: formatted, lat, lng, mapsUrl });
            },
            (error) => {
                if (error.code === error.PERMISSION_DENIED) {
                    reject(
                        new Error(
                            'Izin lokasi ditolak. Aktifkan izin lokasi di browser Anda untuk mengambil alamat otomatis.',
                        ),
                    );
                    return;
                }
                if (error.code === error.TIMEOUT) {
                    reject(new Error('Waktu pencarian lokasi habis. Silakan coba lagi.'));
                    return;
                }
                reject(new Error('Lokasi tidak dapat dideteksi saat ini. Isi alamat secara manual.'));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000,
            },
        );
    });
}
