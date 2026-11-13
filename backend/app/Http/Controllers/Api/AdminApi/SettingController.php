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
            'data' => $settings->map(function ($s) {
                $value = $s->value;

                if (in_array($s->key, ['logo', 'hero_image'], true) && $value && !str_starts_with($value, 'http')) {
                    $value = asset('storage/' . $value);
                }

                // Diaporama : expose l'image en URL pour l'aperçu + le chemin brut pour la sauvegarde
                if ($s->key === 'hero_slides' && $value) {
                    $slides = json_decode($value, true) ?: [];
                    $value = json_encode(array_map(fn ($sl) => [
                        'title' => $sl['title'] ?? '',
                        'subtitle' => $sl['subtitle'] ?? '',
                        'path' => $sl['image'] ?? null,
                        'image' => !empty($sl['image']) && !str_starts_with($sl['image'], 'http')
                            ? asset('storage/' . $sl['image'])
                            : ($sl['image'] ?? null),
                    ], $slides));
                }

                return [
                    'key' => $s->key,
                    'value' => $value,
                    'group' => $s->group,
                ];
            }),
        ]);
    }

    public function update(Request $request, ImageService $images)
    {
        $data = $request->validate([
            'settings' => ['nullable', 'array'],
            'settings.*' => ['nullable', 'string', 'max:5000'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'hero_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'slides' => ['nullable', 'string', 'max:20000'],
            'slide_files' => ['nullable', 'array', 'max:8'],
            'slide_files.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        foreach ($data['settings'] ?? [] as $key => $value) {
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

        // Diaporama hero : slides JSON + fichiers associés (slide_files[index])
        if ($request->filled('slides')) {
            $decoded = json_decode($request->input('slides'), true);
            if (is_array($decoded)) {
                $slideFiles = $request->file('slide_files') ?: [];
                $clean = [];

                foreach (array_slice($decoded, 0, 8) as $slide) {
                    $image = $slide['image'] ?? null;

                    // Nouveau fichier uploadé pour cette slide
                    if (!empty($slide['new_image']) && isset($slideFiles[$slide['new_image']])) {
                        $image = $images->store($slideFiles[$slide['new_image']], 'settings/slides');
                    }

                    // Sécurité : chemin local valide ou URL http(s) uniquement
                    if ($image && !str_starts_with($image, 'http') && (str_contains($image, '..') || str_starts_with($image, '/'))) {
                        $image = null;
                    }

                    $clean[] = [
                        'title' => mb_substr((string) ($slide['title'] ?? ''), 0, 200),
                        'subtitle' => mb_substr((string) ($slide['subtitle'] ?? ''), 0, 300),
                        'image' => $image,
                    ];
                }

                StoreSetting::updateOrCreate(
                    ['key' => 'hero_slides'],
                    ['value' => json_encode($clean), 'group' => 'general']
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
