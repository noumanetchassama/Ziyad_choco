<?php

namespace App\Http\Controllers\Api\AdminApi;

use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use App\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SettingController extends Controller
{
    /**
     * Clés modifiables depuis l'administration.
     */
    private const ALLOWED_KEYS = [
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
        $settings = StoreSetting::orderBy('group')->orderBy('key')->get();

        return response()->json([
            'data' => $settings->map(fn ($s) => [
                'key' => $s->key,
                'value' => $s->key === 'logo' || $s->key === 'hero_image'
                    ? ($s->value && !str_starts_with($s->value, 'http') ? asset('storage/' . $s->value) : $s->value)
                    : $s->value,
                'group' => $s->group,
            ]),
        ]);
    }

    public function update(Request $request, ImageService $images)
    {
        $data = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*' => ['nullable', 'string', 'max:5000'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'hero_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        foreach ($data['settings'] as $key => $value) {
            if (!in_array($key, self::ALLOWED_KEYS, true)) {
                continue;
            }

            StoreSetting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => $this->groupFor($key)]
            );
        }

        foreach (['logo', 'hero_image'] as $fileKey) {
            if ($request->hasFile($fileKey)) {
                $old = StoreSetting::where('key', $fileKey)->value('value');
                if ($old && !str_starts_with($old, 'http')) {
                    Storage::disk('public')->delete($old);
                }

                $path = $images->store($request->file($fileKey), 'settings');
                StoreSetting::updateOrCreate(
                    ['key' => $fileKey],
                    ['value' => $path, 'group' => 'general']
                );
            }
        }

        return response()->json(['message' => 'Paramètres enregistrés avec succès.']);
    }

    private function groupFor(string $key): string
    {
        return match (true) {
            str_starts_with($key, 'about_') => 'about',
            str_contains($key, '_url') => 'social',
            in_array($key, ['whatsapp_number', 'phone', 'address', 'opening_hours'], true) => 'contact',
            default => 'general',
        };
    }
}
