<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $primary = $this->images->firstWhere('is_primary', true) ?? $this->images->first();

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'price' => $this->price,
            'old_price' => $this->old_price,
            'is_available' => $this->is_available,
            'is_published' => $this->is_published,
            'is_featured' => $this->is_featured,
            'color' => $this->color,
            'size' => $this->size,
            'dimensions' => $this->dimensions,
            'reference' => $this->reference,
            'category' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ]),
            'image' => $primary?->url,
            'images_count' => $this->whenCounted('images'),
            'created_at' => $this->created_at,
        ];
    }
}
