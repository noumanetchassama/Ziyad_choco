<?php

namespace App\Http\Controllers\Api\AdminApi;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreImagesRequest;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function __construct(private ImageService $images) {}

    public function index(Request $request)
    {
        $products = Product::with(['category', 'images'])
            ->withCount('images')
            ->when($request->filled('search'), fn ($q) => $q->where('name', 'like', '%' . $request->string('search')->trim() . '%'))
            ->when($request->filled('category_id'), fn ($q) => $q->where('category_id', $request->integer('category_id')))
            ->when($request->filled('status'), function ($q) use ($request) {
                match ($request->query('status')) {
                    'published' => $q->where('is_published', true),
                    'draft' => $q->where('is_published', false),
                    'available' => $q->where('is_available', true),
                    'unavailable' => $q->where('is_available', false),
                    default => null,
                };
            })
            ->latest()
            ->paginate(min($request->integer('per_page', 15), 100))
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function store(StoreProductRequest $request)
    {
        $product = Product::create($request->validated());

        return (new ProductDetailResource($product->load(['category', 'images'])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Product $product)
    {
        return new ProductDetailResource($product->load(['category', 'images']));
    }

    public function update(UpdateProductRequest $request, Product $product)
    {
        $product->update($request->validated());

        return new ProductDetailResource($product->fresh(['category', 'images']));
    }

    public function destroy(Product $product)
    {
        DB::transaction(function () use ($product) {
            foreach ($product->images as $image) {
                $this->images->delete($image->path);
            }
            $product->delete();
        });

        return response()->json(['message' => 'Produit supprimé avec succès.']);
    }

    public function publish(Request $request, Product $product)
    {
        $product->update(['is_published' => $request->boolean('is_published', !$product->is_published)]);

        return new ProductResource($product->load(['category', 'images'])->loadCount('images'));
    }

    public function availability(Request $request, Product $product)
    {
        $product->update(['is_available' => $request->boolean('is_available', !$product->is_available)]);

        return new ProductResource($product->load(['category', 'images'])->loadCount('images'));
    }

    public function addImages(StoreImagesRequest $request, Product $product)
    {
        $hasImages = $product->images()->exists();

        foreach ($request->file('images') as $i => $file) {
            $path = $this->images->store($file, "products/{$product->id}");

            $product->images()->create([
                'path' => $path,
                'is_primary' => $request->boolean('set_primary') && !$hasImages && $i === 0,
                'sort_order' => $product->images()->max('sort_order') + 1 + $i,
            ]);
        }

        return new ProductDetailResource($product->fresh(['category', 'images']));
    }

    public function deleteImage(Product $product, int $imageId)
    {
        $image = $product->images()->findOrFail($imageId);
        $wasPrimary = $image->is_primary;

        $this->images->delete($image->path);
        $image->delete();

        if ($wasPrimary) {
            $product->images()->orderBy('sort_order')->first()?->update(['is_primary' => true]);
        }

        return new ProductDetailResource($product->fresh(['category', 'images']));
    }

    public function setPrimaryImage(Product $product, int $imageId)
    {
        $product->images()->update(['is_primary' => false]);
        $product->images()->findOrFail($imageId)->update(['is_primary' => true]);

        return new ProductDetailResource($product->fresh(['category', 'images']));
    }

    public function reorderImages(Request $request, Product $product)
    {
        $data = $request->validate([
            'order' => ['required', 'array'],
            'order.*' => ['integer', 'exists:product_images,id'],
        ]);

        foreach ($data['order'] as $i => $imageId) {
            $product->images()->where('id', $imageId)->update(['sort_order' => $i]);
        }

        return new ProductDetailResource($product->fresh(['category', 'images']));
    }
}
