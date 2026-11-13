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
    ];

    public function index()
    {
        $settings = StoreSetting::allAsKeyValue();

        return response()->json([
            'data' => collect(self::PUBLIC_KEYS)
                ->mapWithKeys(fn ($key) => [$key => $settings[$key] ?? null])
                ->all(),
        ]);
    }
}
