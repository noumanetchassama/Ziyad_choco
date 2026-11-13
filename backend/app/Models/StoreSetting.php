<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class StoreSetting extends Model
{
    protected $fillable = [
        'key',
        'value',
        'group',
    ];

    /**
     * Récupère tous les paramètres sous forme clé => valeur (avec cache).
     */
    public static function allAsKeyValue(): array
    {
        return Cache::remember('store_settings', 3600, function () {
            return static::pluck('value', 'key')->toArray();
        });
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        return static::allAsKeyValue()[$key] ?? $default;
    }

    protected static function booted(): void
    {
        static::saved(fn () => Cache::forget('store_settings'));
        static::deleted(fn () => Cache::forget('store_settings'));
    }
}
