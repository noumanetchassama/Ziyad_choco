<?php

namespace App\Http\Controllers\Api\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    /**
     * Clés publiques exposées sans authentification.
     * Aucune donnée sensible ne doit figurer dans cette liste.
     */
    private const PUBLIC_KEYS = [
        'store_name',
        'store_description',
        'logo',
        'whatsapp_number',
        'phone',
        'address',
        'opening_hours',
        'facebook_url',
        'instagram_url',
        'tiktok_url',
        'about_story',
        'about_mission',
        'about_values',
        'hero_image',
        'hero_slides',
    ];

    public function index()
    {
        $settings = StoreSetting::allAsKeyValue();

        // Convertit les chemins de fichiers locaux en URLs absolues
        foreach (['logo', 'hero_image'] as $fileKey) {
            $value = $settings[$fileKey] ?? null;
            if ($value && !str_starts_with($value, 'http')) {
                $settings[$fileKey] = asset('storage/' . $value);
            }
        }

        // Diaporama hero : JSON → tableau avec URLs absolues
        $slides = [];
        if (!empty($settings['hero_slides'])) {
            $decoded = json_decode($settings['hero_slides'], true);
            if (is_array($decoded)) {
                $slides = array_values(array_filter(array_map(function ($s) {
                    $image = $s['image'] ?? null;
                    if (!$image) return null;
                    if (!str_starts_with($image, 'http')) {
                        $image = asset('storage/' . $image);
                    }
                    return [
                        'image' => $image,
                        'title' => $s['title'] ?? '',
                        'subtitle' => $s['subtitle'] ?? '',
                    ];
                }, $decoded)));
            }
        }
        $settings['hero_slides'] = $slides;

        return response()->json([
            'data' => collect(self::PUBLIC_KEYS)
                ->mapWithKeys(fn ($key) => [$key => $settings[$key] ?? null])
                ->all(),
        ]);
    }
}
