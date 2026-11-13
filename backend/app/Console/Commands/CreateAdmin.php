<?php

namespace App\Console\Commands;

use App\Models\Administrator;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class CreateAdmin extends Command
{
    protected $signature = 'admin:create
                            {--name= : Nom de l\'administrateur}
                            {--email= : Adresse email}
                            {--password= : Mot de passe (sinon demandé de façon sécurisée)}';

    protected $description = 'Créer un compte administrateur de manière sécurisée';

    public function handle(): int
    {
        if (Administrator::count() > 0 && !$this->confirm('Un administrateur existe déjà. Créer un autre compte ?')) {
            return self::SUCCESS;
        }

        $name = $this->option('name') ?: $this->ask('Nom');
        $email = $this->option('email') ?: $this->ask('Email');
        $password = $this->option('password') ?: $this->secret('Mot de passe');

        $data = validator([
            'name' => $name,
            'email' => $email,
            'password' => $password,
        ], [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:administrators,email'],
            'password' => ['required', 'string', Password::min(8)->mixedCase()->numbers()],
        ])->validate();

        Administrator::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
        ]);

        $this->info("Administrateur « {$data['name']} » ({$data['email']}) créé avec succès.");

        return self::SUCCESS;
    }
}
