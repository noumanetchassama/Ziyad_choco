<?php

namespace App\Http\Controllers\Api\AdminApi;

use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use App\Services\ImageService;
use Illuminate\Http\Request;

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
        $settings = StoreSetting::orderBy('group')
            ->orderBy('key')
            ->get()
            ->filter(fn ($s) => !str_ends_with($s->key, '_public_id'));

        return response()->json([
            'data' => $settings->map(function ($s) {
                $value = $s->value;

                if (
                    in_array($s->key, ['logo', 'hero_image'], true)
                    && $value
                    && !str_starts_with($value, 'http')
                ) {
                    $value = asset('storage/' . $value);
                }

                // Diaporama : URL d'aperçu + chemin + identifiant Cloudinary.
                if ($s->key === 'hero_slides' && $value) {
                    $slides = json_decode($value, true) ?: [];

                    $value = json_encode(array_map(fn ($sl) => [
                        'title' => $sl['title'] ?? '',
                        'subtitle' => $sl['subtitle'] ?? '',
                        'path' => $sl['image'] ?? null,
                        'image' => !empty($sl['image']) && !str_starts_with($sl['image'], 'http')
                            ? asset('storage/' . $sl['image'])
                            : ($sl['image'] ?? null),
                        'public_id' => $sl['public_id'] ?? null,
                    ], $slides));
                }

                return [
                    'key' => $s->key,
                    'value' => $value,
                    'group' => $s->group,
                ];
            })->values(),
        ]);
    }

    public function update(Request $request, ImageService $images)
    {
        $data = $request->validate([
            'settings' => ['nullable', 'array'],
            'settings.*' => ['nullable', 'string', 'max:5000'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,svg', 'max:4096'],
            'hero_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:8192'],
            'slides' => ['nullable', 'string', 'max:20000'],
            'slide_files' => ['nullable', 'array', 'max:8'],
            'slide_files.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ]);

        // 1. Enregistrement des paramètres textuels.
        foreach ($data['settings'] ?? [] as $key => $value) {
            if (!in_array($key, self::ALLOWED_KEYS, true)) {
                continue;
            }

            StoreSetting::updateOrCreate(
                ['key' => $key],
                [
                    'value' => $value,
                    'group' => $this->groupFor($key),
                ]
            );
        }

        // 2. Logo et image principale.
        foreach (['logo', 'hero_image'] as $fileKey) {
            if (!$request->hasFile($fileKey)) {
                continue;
            }

            $oldUrl = StoreSetting::where('key', $fileKey)->value('value');

            $oldPublicId = StoreSetting::where(
                'key',
                $fileKey . '_public_id'
            )->value('value');

            // Upload de la nouvelle image sur Cloudinary.
            $uploaded = $images->store(
                $request->file($fileKey),
                'settings'
            );

            // Enregistrement de l'URL.
            StoreSetting::updateOrCreate(
                ['key' => $fileKey],
                [
                    'value' => $uploaded['url'],
                    'group' => 'general',
                ]
            );

            // Enregistrement de l'identifiant Cloudinary.
            StoreSetting::updateOrCreate(
                ['key' => $fileKey . '_public_id'],
                [
                    'value' => $uploaded['public_id'],
                    'group' => 'general',
                ]
            );

            // Suppression de l'ancienne image après remplacement.
            if ($oldUrl || $oldPublicId) {
                $images->delete($oldPublicId, $oldUrl);
            }
        }

        // 3. Diaporama de la page d'accueil.
        if ($request->filled('slides')) {
            $decoded = json_decode($request->input('slides'), true);

            if (is_array($decoded)) {
                $oldSlidesJson = StoreSetting::where('key', 'hero_slides')
                    ->value('value');

                $oldSlides = json_decode($oldSlidesJson ?? '[]', true) ?: [];

                $slideFiles = $request->file('slide_files') ?: [];
                $clean = [];

                foreach (array_slice($decoded, 0, 8) as $slide) {
                    // Le chemin original est prioritaire pour préserver
                    // les anciennes images lors de la sauvegarde.
                    $image = $slide['path'] ?? $slide['image'] ?? null;
                    $publicId = $slide['public_id'] ?? null;

                    // Nouveau fichier envoyé pour cette diapositive.
                   if (
                        isset($slide['new_image'])
                        && isset($slideFiles[$slide['new_image']])
                        ) {
                        $uploaded = $images->store(
                            $slideFiles[$slide['new_image']],
                            'settings/slides'
                        );

                        $image = $uploaded['url'];
                        $publicId = $uploaded['public_id'];
                    }

                    // Sécurité sur les anciens chemins locaux.
                    if (
                        $image
                        && !str_starts_with($image, 'http')
                        && (
                            str_contains($image, '..')
                            || str_starts_with($image, '/')
                        )
                    ) {
                        $image = null;
                        $publicId = null;
                    }

                    $clean[] = [
                        'title' => mb_substr(
                            (string) ($slide['title'] ?? ''),
                            0,
                            200
                        ),
                        'subtitle' => mb_substr(
                            (string) ($slide['subtitle'] ?? ''),
                            0,
                            300
                        ),
                        'image' => $image,
                        'public_id' => $publicId,
                    ];
                }

                // Sauvegarde du nouveau diaporama.
                StoreSetting::updateOrCreate(
                    ['key' => 'hero_slides'],
                    [
                        'value' => json_encode($clean),
                        'group' => 'general',
                    ]
                );

                // Suppression des anciennes images qui ne sont plus utilisées.
                $newPublicIds = array_filter(array_column($clean, 'public_id'));
                $newImages = array_filter(array_column($clean, 'image'));

                foreach ($oldSlides as $oldSlide) {
                    $oldImage = $oldSlide['image'] ?? null;
                    $oldPublicId = $oldSlide['public_id'] ?? null;

                    $stillUsed = (
                        $oldPublicId
                        && in_array($oldPublicId, $newPublicIds, true)
                    ) || (
                        $oldImage
                        && in_array($oldImage, $newImages, true)
                    );

                    if (!$stillUsed && ($oldImage || $oldPublicId)) {
                        $images->delete($oldPublicId, $oldImage);
                    }
                }
            }
        }

        return response()->json([
            'message' => 'Paramètres enregistrés avec succès.',
        ]);
    }

    private function groupFor(string $key): string
    {
        return match (true) {
            str_starts_with($key, 'about_') => 'about',
            str_contains($key, '_url') => 'social',
            in_array($key, [
                'whatsapp_number',
                'phone',
                'address',
                'opening_hours',
            ], true) => 'contact',
            default => 'general',
        };
    }
}
