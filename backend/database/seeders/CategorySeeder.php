<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            // Pagnes et tissus
            ['Wax', 'wax', 'Pagne wax authentique, couleurs éclatants, motifs traditionnels.'],
            ['Bazin', 'bazin', 'Bazin riche et damas, tissus de luxe africains.'],
            ['Pagnes tissés', 'pagnes-tisses', 'Pagnes tissés main, densité et fini premium.'],
            ['Autres tissus', 'autres-tissus', 'Lin, coton, bogolan et autres matières.'],
            // Sacs à main
            ['Sacs à main', 'sacs-a-main', 'Sacs à main élégants pour toutes les occasions.'],
            ['Sacs bandoulières', 'sacs-bandoulieres', 'Sacs bandoulières pratiques et stylés.'],
            ['Pochettes', 'pochettes', 'Pochettes chic pour sortie et soirée.'],
            ['Portefeuilles', 'portefeuilles', 'Portefeuilles en cuir et matières durables.'],
            // Valises et bagages
            ['Valises', 'valises', 'Valises rigides et souples, format cabine et soute.'],
            ['Sacs de voyage', 'sacs-de-voyage', 'Sacs de voyage spacieuses et robustes.'],
            ['Sacs à dos', 'sacs-a-dos', 'Sacs à dos mode et fonctionnels.'],
            // Voiles et foulards
            ['Voiles', 'voiles', 'Voiles légers et opaques, qualité premium.'],
            ['Hijabs', 'hijabs', 'Hijabs en jersey, crêpe et dentelle.'],
            ['Foulards', 'foulards', 'Foulards en soie et synthétique, motifs variés.'],
            ['Bonnets', 'bonnets', 'Bonnets tricotés et turbans chic.'],
            // Bijoux et accessoires
            ['Colliers', 'colliers', 'Colliers en perles, dorés et argentés.'],
            ['Bracelets', 'bracelets', 'Bracelets fins, manchettes et joncs.'],
            ['Boucles d\'oreilles', 'boucles-doreilles', 'Boucles d\'oreilles pour toutes les morphologies.'],
            ['Lunettes', 'lunettes', 'Lunettes de soleil et optiques tendance.'],
            ['Ceintures', 'ceintures', 'Ceintures en cuir, tressées et fantaisie.'],
            // Autres articles
            ['Chaussures', 'chaussures', 'Chaussures femme : sandales, escarpins, baskets.'],
            ['Autres articles de mode', 'autres-articles', 'Nouveautés et pièces uniques.'],
        ];

        $demoDir = storage_path('app/public/demo');

        foreach ($categories as $i => [$name, $slug, $description]) {
            $image = null;
            $files = File::files("$demoDir/$slug");
            if ($files) {
                $image = 'demo/' . $slug . '/' . $files[0]->getFilename();
            }

            Category::updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $name,
                    'description' => $description,
                    'image' => $image,
                    'is_active' => true,
                    'sort_order' => $i,
                ]
            );
        }
    }
}
