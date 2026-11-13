<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

/**
 * Produits de démonstration.
 *
 * Les images sont lues depuis storage/app/public/demo/{slug-catégorie}/.
 * Elles sont des visuels d'illustration temporaires (cf. docs) et seront
 * remplacées par les vraies photos de la boutique via l'administration.
 */
class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $demoDir = storage_path('app/public/demo');

        $products = [
            // Wax
            ['Wax Élégance Or', 'wax', 15000, 18000, true, true, true, 'Multicolore', null, '6 yards'],
            ['Wax Princesse', 'wax', 12000, null, true, true, false, 'Rose doré', null, '6 yards'],
            // Bazin
            ['Bazin Damask Royan', 'bazin', 25000, 30000, true, true, true, 'Bleu roi', null, '6 yards'],
            ['Bazin Tissé Main', 'bazin', 35000, null, false, true, false, 'Bordeaux', null, '6 yards'],
            // Pagnes tissés
            ['Pagne Tissé Kente', 'pagnes-tisses', 20000, null, true, true, false, 'Multicolore', null, '4 yards'],
            // Sacs
            ['Sac à Main Cuir Camel', 'sacs-a-main', 45000, null, true, true, true, 'Camel', null, null],
            ['Sac Bandoulière Mini', 'sacs-bandoulieres', 18000, 22000, true, true, false, 'Noir', null, null],
            ['Pochette Soirée Dorée', 'pochettes', 12000, null, true, false, false, 'Doré', null, null],
            ['Portefeuille Cuir marron', 'portefeuilles', 8000, null, true, true, false, 'Marron', null, null],
            // Bagages
            ['Valise Cabine 55cm', 'valises', 85000, 95000, true, true, true, 'Argent', null, '55 x 40 x 20 cm'],
            ['Sac de Voyage 90L', 'sacs-de-voyage', 55000, null, true, false, false, 'Bleu marine', null, '90 L'],
            ['Sac à Dos City', 'sacs-a-dos', 25000, null, false, true, false, 'Gris', null, null],
            // Voiles & foulards
            ['Voile Mousseline Premium', 'voiles', 5000, null, true, true, false, 'Beige', null, null],
            ['Hijab Jersey Confort', 'hijabs', 3000, null, true, true, false, 'Noir', null, null],
            ['Foulard Soie Imprimé', 'foulards', 9000, null, true, false, false, 'Multicolore', null, null],
            ['Bonnet Tricot Oversize', 'bonnets', 4000, null, true, true, false, 'Crème', null, null],
            // Bijoux
            ['Collier Perles Dorées', 'colliers', 7000, null, true, true, true, 'Doré', null, null],
            ['Bracelet Jonc Argenté', 'bracelets', 5500, null, true, false, false, 'Argent', null, null],
            ['Boucles d\'Oreilles Fines', 'boucles-doreilles', 4500, null, true, true, false, 'Or', null, null],
            ['Lunettes de Soleil Cat-Eye', 'lunettes', 15000, null, true, false, false, 'Écaille', null, null],
            ['Ceinture Cuir Tressée', 'ceintures', 10000, null, true, false, false, 'Marron', 'S/M/L', null],
            // Autres
            ['Sandales Talon Carré', 'chaussures', 28000, null, true, false, false, 'Noir', '38-42', null],
            ['Robe Wax Pagne', 'autres-articles', 30000, null, true, true, true, 'Rouge', 'M/L', null],
        ];

        foreach ($products as $i => [$name, $catSlug, $price, $oldPrice, $available, $published, $featured, $color, $size, $dimensions]) {
            $category = Category::where('slug', $catSlug)->firstOrFail();

            $product = Product::updateOrCreate(
                ['slug' => \Illuminate\Support\Str::slug($name)],
                [
                    'category_id' => $category->id,
                    'name' => $name,
                    'description' => "{$name} — pièce sélectionnée par Ziyad_Choco Shop. Qualité premium, finitions soignées. Contactez-nous sur WhatsApp pour toute question ou commande.",
                    'price' => $price,
                    'old_price' => $oldPrice,
                    'is_available' => $available,
                    'is_published' => $published,
                    'is_featured' => $featured,
                    'color' => $color,
                    'size' => $size,
                    'dimensions' => $dimensions,
                    'reference' => 'ZC-' . str_pad($i + 1, 4, '0', STR_PAD_LEFT),
                ]
            );

            // Images de démonstration : jusqu'à 2 visuels du dossier de la catégorie
            if (!$product->images()->exists()) {
                $files = File::files($demoDir . '/' . $catSlug);
                $files = array_slice($files, 0, 2);

                foreach ($files as $j => $file) {
                    $product->images()->create([
                        'path' => 'demo/' . $catSlug . '/' . $file->getFilename(),
                        'is_primary' => $j === 0,
                        'sort_order' => $j,
                    ]);
                }
            }
        }
    }
}
