<?php

namespace Tests\Feature;

use App\Services\ImageService;
use Illuminate\Http\UploadedFile;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Category;
use App\Models\Administrator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_admin_dashboard(): void
    {
        $response = $this->getJson('/api/admin/dashboard/stats');

        $response->assertUnauthorized();
    }

    public function test_guest_cannot_access_admin_products(): void
    {
        $response = $this->getJson('/api/admin/products');

        $response->assertUnauthorized();
    }

    public function test_guest_cannot_access_admin_categories(): void
    {
        $response = $this->getJson('/api/admin/categories');

        $response->assertUnauthorized();
    }

    public function test_admin_can_login_with_valid_credentials(): void
{
    Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $response = $this->postJson('/api/admin/auth/login', [
        'email' => 'admin@test.com',
        'password' => 'Password123!',
    ]);

    $response->assertOk()
        ->assertJsonStructure([
            'token',
            'admin' => ['id', 'name', 'email'],
        ]);
}

    public function test_admin_cannot_login_with_invalid_password(): void
{
    Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $response = $this->postJson('/api/admin/auth/login', [
        'email' => 'admin@test.com',
        'password' => 'WrongPassword',
    ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors('email');
}

    public function test_authenticated_admin_can_access_dashboard(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-dashboard@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->getJson('/api/admin/dashboard/stats');

    $response->assertOk();
}

    public function test_authenticated_admin_can_access_profile(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-profile@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->getJson('/api/admin/auth/me');

    $response->assertOk()
        ->assertJson([
            'id' => $admin->id,
            'name' => 'Admin Test',
            'email' => 'admin-profile@test.com',
        ]);
}

  public function test_logout_invalidates_admin_token(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-logout@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $this->withToken($token)
        ->postJson('/api/admin/auth/logout')
        ->assertOk();

    // Réinitialiser le guard d'authentification
    $this->app['auth']->forgetGuards();

    // Vérifier que l'ancien token ne fonctionne plus
    $this->withToken($token)
        ->getJson('/api/admin/auth/me')
        ->assertUnauthorized();
}

public function test_guest_cannot_modify_products(): void
{
    $routes = [
        ['POST', '/api/admin/products'],
        ['GET', '/api/admin/products/999'],
        ['PUT', '/api/admin/products/999'],
        ['PATCH', '/api/admin/products/999'],
        ['DELETE', '/api/admin/products/999'],
        ['PATCH', '/api/admin/products/999/availability'],
        ['POST', '/api/admin/products/999/images'],
        ['PUT', '/api/admin/products/999/images/order'],
        ['DELETE', '/api/admin/products/999/images/999'],
        ['PATCH', '/api/admin/products/999/images/999/primary'],
        ['PATCH', '/api/admin/products/999/publish'],
    ];

    foreach ($routes as [$method, $uri]) {
        $this->json($method, $uri)->assertUnauthorized();
    }
}

public function test_guest_cannot_modify_categories(): void
{
    $routes = [
        ['POST', '/api/admin/categories'],
        ['GET', '/api/admin/categories/999'],
        ['PUT', '/api/admin/categories/999'],
        ['PATCH', '/api/admin/categories/999'],
        ['DELETE', '/api/admin/categories/999'],
    ];

    foreach ($routes as [$method, $uri]) {
        $this->json($method, $uri)->assertUnauthorized();
    }
}

public function test_category_creation_requires_a_name(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-category@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->postJson('/api/admin/categories', [
            'description' => 'Catégorie de test',
        ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors('name');
}

public function test_category_creation_rejects_invalid_sort_order(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-sort@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->postJson('/api/admin/categories', [
            'name' => 'Catégorie test',
            'sort_order' => -1,
        ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors('sort_order');
}

public function test_admin_can_create_category_successfully(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-create-category@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->postJson('/api/admin/categories', [
            'name' => 'Vêtements africains',
            'description' => 'Collection de vêtements africains',
            'is_active' => true,
            'sort_order' => 1,
        ]);

    $response->assertCreated()
        ->assertJsonPath('data.name', 'Vêtements africains')
        ->assertJsonPath('data.slug', 'vetements-africains');

    $this->assertDatabaseHas('categories', [
        'name' => 'Vêtements africains',
        'slug' => 'vetements-africains',
    ]);
}

public function test_admin_can_update_category_successfully(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-update-category@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = \App\Models\Category::create([
        'name' => 'Ancienne catégorie',
        'is_active' => true,
        'sort_order' => 1,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->putJson('/api/admin/categories/' . $category->id, [
            'name' => 'Nouvelle catégorie',
            'description' => 'Description mise à jour',
            'is_active' => false,
            'sort_order' => 2,
        ]);

    $response->assertOk()
        ->assertJsonPath('data.name', 'Nouvelle catégorie')
        ->assertJsonPath('data.description', 'Description mise à jour')
        ->assertJsonPath('data.is_active', false);

    $this->assertDatabaseHas('categories', [
        'id' => $category->id,
        'name' => 'Nouvelle catégorie',
        'sort_order' => 2,
    ]);
}
public function test_admin_can_delete_empty_category(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-delete-category@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = \App\Models\Category::create([
        'name' => 'Catégorie à supprimer',
        'is_active' => true,
        'sort_order' => 1,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->deleteJson('/api/admin/categories/' . $category->id);

    $response->assertOk()
        ->assertJson([
            'message' => 'Catégorie supprimée avec succès.',
        ]);

    $this->assertDatabaseMissing('categories', [
        'id' => $category->id,
    ]);
}

public function test_category_with_products_requires_reassignment_before_deletion(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-reassign@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = \App\Models\Category::create([
        'name' => 'Catégorie avec produits',
        'is_active' => true,
        'sort_order' => 1,
    ]);

    \App\Models\Product::create([
        'category_id' => $category->id,
        'name' => 'Produit test',
        'price' => 5000,
        'is_available' => true,
        'is_published' => true,
        'is_featured' => false,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->deleteJson('/api/admin/categories/' . $category->id);

    $response->assertStatus(409)
        ->assertJson([
            'requires_reassignment' => true,
            'products_count' => 1,
        ]);

    $this->assertDatabaseHas('categories', [
        'id' => $category->id,
    ]);
}

public function test_admin_can_delete_category_after_reassigning_products(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-reassign-success@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = \App\Models\Category::create([
        'name' => 'Ancienne catégorie',
    ]);

    $targetCategory = \App\Models\Category::create([
        'name' => 'Nouvelle catégorie',
    ]);

    $product = \App\Models\Product::create([
        'category_id' => $category->id,
        'name' => 'Produit à transférer',
        'price' => 5000,
        'is_available' => true,
        'is_published' => true,
        'is_featured' => false,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->deleteJson('/api/admin/categories/' . $category->id, [
            'reassign_to' => $targetCategory->id,
        ]);

    $response->assertOk();

    $this->assertDatabaseMissing('categories', [
        'id' => $category->id,
    ]);

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'category_id' => $targetCategory->id,
    ]);
}


public function test_product_creation_requires_valid_fields(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-product-validation@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $category = \App\Models\Category::create([
        'name' => 'Catégorie produit',
    ]);

    $response = $this->withToken($token)
        ->postJson('/api/admin/products', [
            'category_id' => $category->id,
            'name' => '',
            'price' => -100,
        ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['name', 'price']);
}

public function test_product_creation_rejects_nonexistent_category(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-product-category@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->postJson('/api/admin/products', [
            'category_id' => 99999,
            'name' => 'Produit test',
            'price' => 5000,
        ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors('category_id');
}

public function test_admin_can_create_product_successfully(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-product-create@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = \App\Models\Category::create([
        'name' => 'Accessoires',
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->postJson('/api/admin/products', [
            'category_id' => $category->id,
            'name' => 'Sac traditionnel',
            'description' => 'Sac de démonstration',
            'price' => 15000,
            'old_price' => 20000,
            'is_available' => true,
            'is_published' => true,
            'is_featured' => false,
        ]);

    $response->assertCreated()
        ->assertJsonPath('data.name', 'Sac traditionnel')
        ->assertJsonPath('data.price', 15000);

    $this->assertDatabaseHas('products', [
        'name' => 'Sac traditionnel',
        'category_id' => $category->id,
        'price' => 15000,
    ]);
}

public function test_admin_can_update_product_successfully(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-product-update@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = \App\Models\Category::create([
        'name' => 'Vêtements',
    ]);

    $product = \App\Models\Product::create([
        'category_id' => $category->id,
        'name' => 'Ancien produit',
        'price' => 10000,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->putJson('/api/admin/products/' . $product->id, [
            'name' => 'Nouveau produit',
            'price' => 12000,
        ]);

    $response->assertOk()
        ->assertJsonPath('data.name', 'Nouveau produit')
        ->assertJsonPath('data.price', 12000);

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'name' => 'Nouveau produit',
        'price' => 12000,
    ]);
}

public function test_admin_can_delete_product_successfully(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-product-delete@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = \App\Models\Category::create([
        'name' => 'Produits à supprimer',
    ]);

    $product = \App\Models\Product::create([
        'category_id' => $category->id,
        'name' => 'Produit à supprimer',
        'price' => 5000,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->deleteJson('/api/admin/products/' . $product->id);

    $response->assertOk();

    $this->assertDatabaseMissing('products', [
        'id' => $product->id,
    ]);
}


public function test_admin_can_set_product_primary_image(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-primary@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Sac test',
        'price' => 10000,
    ]);

    $firstImage = ProductImage::create([
        'product_id' => $product->id,
        'path' => 'first.jpg',
        'is_primary' => true,
    ]);

    $secondImage = ProductImage::create([
        'product_id' => $product->id,
        'path' => 'second.jpg',
        'is_primary' => false,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->patchJson("/api/admin/products/{$product->id}/images/{$secondImage->id}/primary");

    $response->assertOk();

    $this->assertDatabaseHas('product_images', [
        'id' => $firstImage->id,
        'is_primary' => false,
    ]);

    $this->assertDatabaseHas('product_images', [
        'id' => $secondImage->id,
        'is_primary' => true,
    ]);
}

public function test_admin_cannot_set_another_products_image_as_primary(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-foreign-primary@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $productA = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit A',
        'price' => 10000,
    ]);

    $productB = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit B',
        'price' => 12000,
    ]);

    $imageA = ProductImage::create([
        'product_id' => $productA->id,
        'path' => 'a.jpg',
        'is_primary' => true,
    ]);

    $imageB = ProductImage::create([
        'product_id' => $productB->id,
        'path' => 'b.jpg',
        'is_primary' => true,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->patchJson("/api/admin/products/{$productA->id}/images/{$imageB->id}/primary");

    $response->assertNotFound();

    $this->assertDatabaseHas('product_images', [
        'id' => $imageA->id,
        'is_primary' => true,
    ]);

    $this->assertDatabaseHas('product_images', [
        'id' => $imageB->id,
        'is_primary' => true,
    ]);
}

public function test_admin_can_reorder_product_images(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-reorder@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit test',
        'price' => 10000,
    ]);

    $imageA = ProductImage::create([
        'product_id' => $product->id,
        'path' => 'a.jpg',
        'sort_order' => 0,
    ]);

    $imageB = ProductImage::create([
        'product_id' => $product->id,
        'path' => 'b.jpg',
        'sort_order' => 1,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->putJson("/api/admin/products/{$product->id}/images/order", [
            'order' => [$imageB->id, $imageA->id],
        ]);

    $response->assertOk();

    $this->assertDatabaseHas('product_images', [
        'id' => $imageB->id,
        'sort_order' => 0,
    ]);

    $this->assertDatabaseHas('product_images', [
        'id' => $imageA->id,
        'sort_order' => 1,
    ]);
}

public function test_admin_cannot_reorder_images_from_another_product(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-foreign-reorder@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $productA = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit A',
        'price' => 10000,
    ]);

    $productB = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit B',
        'price' => 12000,
    ]);

    $imageA = ProductImage::create([
        'product_id' => $productA->id,
        'path' => 'a.jpg',
        'sort_order' => 0,
    ]);

    $imageB = ProductImage::create([
        'product_id' => $productB->id,
        'path' => 'b.jpg',
        'sort_order' => 0,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->putJson("/api/admin/products/{$productA->id}/images/order", [
            'order' => [$imageB->id],
        ]);

    $response->assertUnprocessable();

    $this->assertDatabaseHas('product_images', [
        'id' => $imageA->id,
        'sort_order' => 0,
    ]);

    $this->assertDatabaseHas('product_images', [
        'id' => $imageB->id,
        'sort_order' => 0,
    ]);
}

public function test_admin_cannot_reorder_images_with_duplicate_ids(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-duplicate-reorder@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit test',
        'price' => 10000,
    ]);

    $image = ProductImage::create([
        'product_id' => $product->id,
        'path' => 'a.jpg',
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->putJson("/api/admin/products/{$product->id}/images/order", [
            'order' => [$image->id, $image->id],
        ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors('order.1');
}


public function test_admin_can_delete_primary_image_and_promote_next_image(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-delete-primary@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit test',
        'price' => 10000,
    ]);

    $primaryImage = ProductImage::create([
        'product_id' => $product->id,
        'path' => 'primary.jpg',
        'is_primary' => true,
        'sort_order' => 0,
    ]);

    $nextImage = ProductImage::create([
        'product_id' => $product->id,
        'path' => 'next.jpg',
        'is_primary' => false,
        'sort_order' => 1,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->deleteJson("/api/admin/products/{$product->id}/images/{$primaryImage->id}");

    $response->assertOk();

    $this->assertDatabaseMissing('product_images', [
        'id' => $primaryImage->id,
    ]);

    $this->assertDatabaseHas('product_images', [
        'id' => $nextImage->id,
        'is_primary' => true,
    ]);
}

public function test_admin_cannot_delete_another_products_image(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-delete-foreign@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $productA = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit A',
        'price' => 10000,
    ]);

    $productB = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit B',
        'price' => 12000,
    ]);

    $image = ProductImage::create([
        'product_id' => $productB->id,
        'path' => 'foreign.jpg',
        'is_primary' => true,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->deleteJson("/api/admin/products/{$productA->id}/images/{$image->id}");

    $response->assertNotFound();

    $this->assertDatabaseHas('product_images', [
        'id' => $image->id,
        'product_id' => $productB->id,
        'is_primary' => true,
    ]);
}

public function test_admin_can_publish_product(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-publish@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit à publier',
        'price' => 10000,
        'is_published' => false,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->patchJson("/api/admin/products/{$product->id}/publish", [
            'is_published' => true,
        ]);

    $response->assertOk();

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'is_published' => true,
    ]);
}

public function test_admin_can_unpublish_product(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-unpublish@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit publié',
        'price' => 10000,
        'is_published' => true,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->patchJson("/api/admin/products/{$product->id}/publish", [
            'is_published' => false,
        ]);

    $response->assertOk();

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'is_published' => false,
    ]);
}

public function test_admin_can_toggle_product_availability(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-availability@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $category = Category::create(['name' => 'Accessoires']);

    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Produit disponible',
        'price' => 10000,
        'is_available' => true,
    ]);

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->patchJson("/api/admin/products/{$product->id}/availability", [
            'is_available' => false,
        ]);

    $response->assertOk();

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'is_available' => false,
    ]);
}

public function test_guest_cannot_read_admin_settings(): void
{
    $this->getJson('/api/admin/settings')
        ->assertUnauthorized();
}

public function test_guest_cannot_update_admin_settings(): void
{
    $this->putJson('/api/admin/settings', [
        'settings' => [
            'store_name' => 'Nouvelle boutique',
        ],
    ])->assertUnauthorized();
}


public function test_admin_can_read_settings(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Settings Test',
        'email' => 'admin-settings@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $this->actingAs($admin, 'sanctum')
        ->getJson('/api/admin/settings')
        ->assertOk()
        ->assertJsonStructure([
            'data',
        ]);
}

public function test_admin_can_update_text_settings(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Settings Test',
        'email' => 'admin-update-settings@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $this->actingAs($admin, 'sanctum')
        ->putJson('/api/admin/settings', [
            'settings' => [
                'store_name' => 'Ziyad Choco',
                'whatsapp_number' => '+22890000000',
            ],
        ])
        ->assertOk();

    $this->assertDatabaseHas('store_settings', [
        'key' => 'store_name',
        'value' => 'Ziyad Choco',
    ]);

    $this->assertDatabaseHas('store_settings', [
        'key' => 'whatsapp_number',
        'value' => '+22890000000',
    ]);
}

public function test_admin_cannot_update_unknown_setting_keys(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Settings Test',
        'email' => 'admin-unknown-settings@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $this->actingAs($admin, 'sanctum')
        ->putJson('/api/admin/settings', [
            'settings' => [
                'unknown_key' => 'Valeur interdite',
            ],
        ])
        ->assertOk();

    $this->assertDatabaseMissing('store_settings', [
        'key' => 'unknown_key',
    ]);
}

public function test_admin_can_upload_store_logo(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-upload-logo@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $this->mock(ImageService::class, function ($mock) {
        $mock->shouldReceive('store')
            ->once()
            ->with(
                \Mockery::type(UploadedFile::class),
                'settings'
            )
            ->andReturn([
                'url' => 'https://res.cloudinary.com/demo/logo.png',
                'public_id' => 'ziyad_choco/settings/logo',
            ]);
    });

    $token = $admin->createToken('admin')->plainTextToken;
    $response = $this->withToken($token)->putJson('/api/admin/settings', [
    'logo' => UploadedFile::fake()->create(
        'logo.png',
        100,
        'image/png'
    ),
]);

$response->assertOk();

    $this->assertDatabaseHas('store_settings', [
        'key' => 'logo',
        'value' => 'https://res.cloudinary.com/demo/logo.png',
    ]);

    $this->assertDatabaseHas('store_settings', [
        'key' => 'logo_public_id',
        'value' => 'ziyad_choco/settings/logo',
    ]);
}

public function test_admin_can_upload_hero_image(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-upload-hero@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $this->mock(ImageService::class, function ($mock) {
        $mock->shouldReceive('store')
            ->once()
            ->with(
                \Mockery::type(UploadedFile::class),
                'settings'
            )
            ->andReturn([
                'url' => 'https://res.cloudinary.com/demo/hero.png',
                'public_id' => 'ziyad_choco/settings/hero',
            ]);
    });
    $token = $admin->createToken('admin')->plainTextToken;
    $response = $this->withToken($token)->putJson('/api/admin/settings', [
    'hero_image' => UploadedFile::fake()->create(
        'hero.png',
        100,
        'image/png'
    ),
]);

    $response->assertOk();

    $this->assertDatabaseHas('store_settings', [
        'key' => 'hero_image',
        'value' => 'https://res.cloudinary.com/demo/hero.png',
    ]);

    $this->assertDatabaseHas('store_settings', [
        'key' => 'hero_image_public_id',
        'value' => 'ziyad_choco/settings/hero',
    ]);
}

public function test_admin_can_upload_hero_slide_image(): void
{
    $admin = Administrator::create([
        'name' => 'Admin Test',
        'email' => 'admin-upload-slide@test.com',
        'password' => Hash::make('Password123!'),
    ]);

    $this->mock(ImageService::class, function ($mock) {
        $mock->shouldReceive('store')
            ->once()
            ->with(
                \Mockery::type(UploadedFile::class),
                'settings/slides'
            )
            ->andReturn([
                'url' => 'https://res.cloudinary.com/demo/slide.png',
                'public_id' => 'ziyad_choco/settings/slides/slide',
            ]);
    });

    $token = $admin->createToken('admin')->plainTextToken;

    $response = $this->withToken($token)
        ->put('/api/admin/settings', [
            'slides' => json_encode([
                [
                    'title' => 'Nouvelle collection',
                    'subtitle' => 'Découvrez nos nouveautés',
                    'image' => null,
                    'public_id' => null,
                    'new_image' => 0,
                ],
            ]),
            'slide_files' => [
                UploadedFile::fake()->create(
                    'slide.png',
                    100,
                    'image/png'
                ),
            ],
        ], [
            'Accept' => 'application/json',
        ]);

    $response->assertOk();

    $this->assertDatabaseHas('store_settings', [
        'key' => 'hero_slides',
    ]);

    $savedSlides = json_decode(
        \App\Models\StoreSetting::where('key', 'hero_slides')->value('value'),
        true
    );

    $this->assertSame(
        'https://res.cloudinary.com/demo/slide.png',
        $savedSlides[0]['image']
    );

    $this->assertSame(
        'ziyad_choco/settings/slides/slide',
        $savedSlides[0]['public_id']
    );
}

}
