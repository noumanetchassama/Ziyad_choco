<?php

use App\Http\Controllers\Api\AdminApi\AuthController;
use App\Http\Controllers\Api\AdminApi\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\AdminApi\DashboardController;
use App\Http\Controllers\Api\AdminApi\ProductController as AdminProductController;
use App\Http\Controllers\Api\AdminApi\SettingController as AdminSettingController;
use App\Http\Controllers\Api\PublicApi\CategoryController;
use App\Http\Controllers\Api\PublicApi\ProductController;
use App\Http\Controllers\Api\PublicApi\SettingController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API publique — aucune authentification requise
|--------------------------------------------------------------------------
*/
Route::prefix('public')->group(function () {
    Route::get('/categories', [CategoryController::class, 'index']);

    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/featured', [ProductController::class, 'featured']);
    Route::get('/products/promotions', [ProductController::class, 'promotions']);
    Route::get('/products/{slug}', [ProductController::class, 'show']);

    Route::get('/settings', [SettingController::class, 'index']);
});

/*
|--------------------------------------------------------------------------
| API admin — authentification Sanctum requise
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::get('/dashboard/stats', [DashboardController::class, 'stats']);

        Route::apiResource('products', AdminProductController::class);
        Route::patch('/products/{product}/publish', [AdminProductController::class, 'publish']);
        Route::patch('/products/{product}/availability', [AdminProductController::class, 'availability']);
        Route::post('/products/{product}/images', [AdminProductController::class, 'addImages']);
        Route::delete('/products/{product}/images/{imageId}', [AdminProductController::class, 'deleteImage']);
        Route::patch('/products/{product}/images/{imageId}/primary', [AdminProductController::class, 'setPrimaryImage']);
        Route::put('/products/{product}/images/order', [AdminProductController::class, 'reorderImages']);

        Route::apiResource('categories', AdminCategoryController::class);

        Route::get('/settings', [AdminSettingController::class, 'index']);
        Route::put('/settings', [AdminSettingController::class, 'update']);
    });
});
