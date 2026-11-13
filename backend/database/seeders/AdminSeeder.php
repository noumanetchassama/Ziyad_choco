<?php

namespace Database\Seeders;

use App\Models\Administrator;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Compte de démonstration — À CHANGER en production via `php artisan admin:create`
        Administrator::firstOrCreate(
            ['email' => 'admin@ziyadchoco.tg'],
            [
                'name' => 'Administrateur',
                'password' => Hash::make('Ziyad@2026'),
            ]
        );
    }
}
