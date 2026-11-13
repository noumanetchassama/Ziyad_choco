<?php

namespace App\Http\Controllers\Api\PublicApi;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $products = Product::published()
            ->with(['category', 'images'])
            ->withCount('images')
            ->when($request->filled('search'), function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->string('search')->trim() . '%');
            })
            ->when($request->filled('category_id'), function ($q) use ($request) {
                $q->where('category_id', $request->integer('category_id'));
            })
            ->when($request->filled('category'), function ($q) use ($request) {
                $q->whereHas('category', fn ($c) => $c->where('slug', $request->string('category')));
            })
            ->when($request->filled('min_price'), fn ($q) => $q->where('price', '>=', $request->integer('min_price')))
            ->when($request->filled('max_price'), fn ($q) => $q->where('price', '<=', $request->integer('max_price')))
            ->when($request->filled('available'), fn ($q) => $q->where('is_available', $request->boolean('available')))
            ->when(
                in_array($request->query('sort'), ['price_asc', 'price_desc']),
                fn ($q) => $q->orderBy('price', $request->query('sort') === 'price_asc' ? 'asc' : 'desc'),
                fn ($q) => $q->latest()
            )
            ->paginate(min($request->integer('per_page', 12), 48))
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function featured(Request $request)
    {
        $type = $request->query('type', 'recent');

        $products = Product::published()
            ->with(['category', 'images'])
            ->when($type === 'popular', fn ($q) => $q->where('is_featured', true), fn ($q) => $q->latest())
            ->latest()
            ->limit(8)
            ->get();

        return ProductResource::collection($products);
    }

    public function promotions()
    {
        $products = Product::published()
            ->with(['category', 'images'])
            ->whereNotNull('old_price')
            ->whereColumn('old_price', '>', 'price')
            ->latest()
            ->limit(8)
            ->get();

        return ProductResource::collection($products);
    }

    public function show(string $slug)
    {
        $product = Product::published()
            ->with(['category', 'images'])
            ->where('slug', $slug)
            ->firstOrFail();

        return new ProductDetailResource($product);
    }
}
