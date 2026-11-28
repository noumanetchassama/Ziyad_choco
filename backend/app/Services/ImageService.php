<?php

namespace App\Services;

use Cloudinary\Cloudinary;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ImageService
{
    protected Cloudinary $cloudinary;

    public function __construct()
    {
        $this->cloudinary = new Cloudinary();
    }

    /**
     * Envoie une image sur Cloudinary.
     */
    public function store(UploadedFile $file, string $directory): array
    {
        $result = $this->cloudinary->uploadApi()->upload(
            $file->getRealPath(),
            [
                'folder' => 'ziyad_choco/' . $directory,
                'resource_type' => 'image',
            ]
        );

        return [
            'url' => $result['secure_url'],
            'public_id' => $result['public_id'],
        ];
    }

    /**
     * Supprime une image Cloudinary ou une ancienne image locale.
     */
    public function delete(?string $publicId, ?string $legacyPath = null): void
    {
        if ($publicId) {
            $this->cloudinary->uploadApi()->destroy($publicId);
            return;
        }

        if ($legacyPath && !str_starts_with($legacyPath, 'http')) {
            Storage::disk('public')->delete($legacyPath);
        }
    }
}
