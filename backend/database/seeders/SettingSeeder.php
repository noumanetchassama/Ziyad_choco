<?php

namespace Database\Seeders;

use App\Models\StoreSetting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            // Informations générales — valeurs temporaires à remplacer
            ['store_name', 'Ziyad_Choco Shop', 'general'],
            ['store_description', 'Boutique de mode, accessoires et pagnes au Togo. Élégance, qualité et style à portée de main.', 'general'],
            ['logo', null, 'general'],
            ['hero_image', 'demo/hero.jpg', 'general'],
            ['hero_slides', json_encode([
                ['title' => 'L\'élégance africaine, à portée de main', 'subtitle' => 'Pagnes wax & bazin, sacs, voiles et bijoux sélectionnés avec soin.', 'image' => 'demo/hero.jpg'],
                ['title' => 'Nouveautés chaque semaine', 'subtitle' => 'Découvrez les dernières pièces arrivées à la boutique.', 'image' => 'demo/autres-articles/img-1.jpg'],
                ['title' => 'Commandez en un message', 'subtitle' => 'Simple et rapide : écrivez-nous sur WhatsApp.', 'image' => 'demo/sacs-a-main/img-1.jpg'],
            ]), 'general'],

            // Contact — ⚠️ valeurs temporaires, à remplacer par les vraies coordonnées
            ['whatsapp_number', '22890000000', 'contact'],
            ['phone', 'À DÉFINIR', 'contact'],
            ['address', 'Lomé, Togo — adresse exacte à confirmer', 'contact'],
            ['opening_hours', 'Lundi – Samedi : 9h00 – 19h00', 'contact'],

            // Réseaux sociaux
            ['facebook_url', null, 'social'],
            ['instagram_url', null, 'social'],
            ['tiktok_url', null, 'social'],

            // Page À propos
            ['about_story', "Ziyad_Choco Shop est une boutique indépendante née de la passion pour la mode africaine et les accessoires féminins. Nous sélectionnons des pagnes wax, bazin, voiles, sacs et bijoux avec soin, pour vous proposer des pièces à la fois élégantes, durables et accessibles.\n\n[Texte à personnaliser par la boutique.]", 'about'],
            ['about_mission', "Offrir à chaque cliente un accès simple et agréable à des produits de qualité, avec un service personnalisé et une commande directe via WhatsApp.", 'about'],
            ['about_values', "Élégance · Qualité · Proximité · Prix justes", 'about'],
        ];

        foreach ($settings as [$key, $value, $group]) {
            StoreSetting::updateOrCreate(['key' => $key], ['value' => $value, 'group' => $group]);
        }
    }
}
