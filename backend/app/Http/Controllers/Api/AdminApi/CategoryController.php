<?php

namespace App\Http\Controllers\Api\AdminApi;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Services\ImageService;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function __construct(private ImageService $images) {}

    public function index(Request $request)
    {
        $categories = Category::withCount('products')
            ->when($request->filled('search'), fn ($q) => $q->where('name', 'like', '%' . $request->string('search')->trim() . '%'))
            ->orderBy('sort_order')
            ->orderBy('name')
            ->paginate(min($request->integer('per_page', 50), 100));

        return CategoryResource::collection($categories);
    }

    public function store(CategoryRequest $request)
    {
        $data = $request->safe()->except(['image', 'remove_image']);

        if ($request->hasFile('image')) {
            $uploaded = $this->images->store(
                $request->file('image'),
                'categories'
            );

            $data['image'] = $uploaded['url'];
            $data['image_public_id'] = $uploaded['public_id'];
        }

        $category = Category::create($data);

        return (new CategoryResource($category->loadCount('products')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Category $category)
    {
        return new CategoryResource($category->loadCount('products'));
    }

    public function update(CategoryRequest $request, Category $category)
    {
        $data = $request->safe()->except(['image', 'remove_image']);

        if ($request->hasFile('image')) {
            $uploaded = $this->images->store(
                $request->file('image'),
                'categories'
            );

            $this->images->delete(
                $category->image_public_id,
                $category->image
            );

            $data['image'] = $uploaded['url'];
            $data['image_public_id'] = $uploaded['public_id'];

        } elseif ($request->boolean('remove_image')) {

            $this->images->delete(
                $category->image_public_id,
                $category->image
            );

            $data['image'] = null;
            $data['image_public_id'] = null;
        }

        $category->update($data);

        return new CategoryResource($category->fresh()->loadCount('products'));
    }

    public function destroy(Request $request, Category $category)
    {
        $productsCount = $category->products()->count();

        if ($productsCount > 0) {
            $reassignTo = $request->integer('reassign_to');

            if (!$reassignTo || $reassignTo === $category->id || !Category::where('id', $reassignTo)->exists()) {
                return response()->json([
                    'message' => "Cette catégorie contient {$productsCount} produit(s). Choisissez une catégorie de réaffectation.",
                    'requires_reassignment' => true,
                    'products_count' => $productsCount,
                ], 409);
            }

            $category->products()->update(['category_id' => $reassignTo]);
        }

        $this->images->delete(
            $category->image_public_id,
            $category->image
        );

        $category->delete();

        return response()->json(['message' => 'Catégorie supprimée avec succès.']);
    }
}
