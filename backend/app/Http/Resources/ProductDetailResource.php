<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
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
            'category' => [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ],
            'images' => $this->images->map(fn ($img) => [
                'id' => $img->id,
                'url' => $img->url,
                'is_primary' => $img->is_primary,
                'sort_order' => $img->sort_order,
            ])->values(),
            'created_at' => $this->created_at,
        ];
    }
}
