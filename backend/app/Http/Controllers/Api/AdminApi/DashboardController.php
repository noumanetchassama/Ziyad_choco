<?php

namespace App\Http\Controllers\Api\AdminApi;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats()
    {
        return response()->json([
            'data' => [
                'total_products' => Product::count(),
                'total_categories' => Category::count(),
                'available_products' => Product::where('is_available', true)->count(),
                'unavailable_products' => Product::where('is_available', false)->count(),
                'published_products' => Product::where('is_published', true)->count(),
                'draft_products' => Product::where('is_published', false)->count(),
                'recent_products' => Product::with('category')
                    ->latest()
                    ->limit(5)
                    ->get(['id', 'name', 'slug', 'price', 'is_published', 'is_available', 'category_id', 'created_at']),
            ],
        ]);
    }
}
