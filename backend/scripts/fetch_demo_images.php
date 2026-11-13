<?php

/**
 * Script de développement : télécharge des images d'illustration libres de droits
 * (Wikimedia Commons) dans storage/app/public/demo/ pour le catalogue de démonstration.
 *
 * Usage : php scripts/fetch_demo_images.php
 * Ces images sont TEMPORAIRES et seront remplacées par les vraies photos boutique.
 */

$baseDir = __DIR__ . '/../storage/app/public/demo';
if (!is_dir($baseDir)) {
    mkdir($baseDir, 0775, true);
}

$queries = [
    'hero' => ['african woman traditional dress', 1],
    'wax' => ['kente', 4],
    'bazin' => ['african man traditional robe', 4],
    'pagnes-tisses' => ['kente cloth', 4],
    'autres-tissus' => ['batik fabric', 3],
    'sacs-a-main' => ['handbag', 4],
    'sacs-bandoulieres' => ['crossbody bag', 4],
    'pochettes' => ['clutch purse', 3],
    'portefeuilles' => ['wallet leather', 3],
    'valises' => ['suitcase', 4],
    'sacs-de-voyage' => ['duffel bag', 3],
    'sacs-a-dos' => ['backpack', 3],
    'voiles' => ['headscarf', 4],
    'hijabs' => ['hijab', 4],
    'foulards' => ['silk scarf', 3],
    'bonnets' => ['beanie', 3],
    'colliers' => ['necklace', 4],
    'bracelets' => ['bracelet jewelry', 3],
    'boucles-doreilles' => ['earrings', 3],
    'lunettes' => ['sunglasses', 3],
    'ceintures' => ['belt leather', 3],
    'chaussures' => ['high heel shoes', 3],
    'autres-articles' => ['evening dress', 4],
];

function curlGet(string $url): ?string
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_USERAGENT => 'ZiyadChocoBot/1.0 (demo images)',
    ]);
    $out = curl_exec($ch);
    curl_close($ch);
    return $out === false || $out === '' ? null : $out;
}

function curlDownload(string $url, string $dest): bool
{
    $ch = curl_init($url);
    $fp = fopen($dest, 'wb');
    curl_setopt_array($ch, [
        CURLOPT_FILE => $fp,
        CURLOPT_TIMEOUT => 60,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_USERAGENT => 'ZiyadChocoBot/1.0 (demo images)',
    ]);
    curl_exec($ch);
    curl_close($ch);
    fclose($fp);

    return is_file($dest) && filesize($dest) > 15000 && filesize($dest) < 15000000;
}

$downloaded = 0;
$failed = [];

foreach ($queries as $folder => [$query, $count]) {
    $dir = "$baseDir/$folder";
    if (!is_dir($dir)) {
        mkdir($dir, 0775, true);
    }

    $existing = glob("$dir/*.{jpg,jpeg,png,webp}", GLOB_BRACE) ?: [];
    if (count($existing) >= $count) {
        echo "[skip] $folder (déjà peuplé)\n";
        continue;
    }

    $api = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search'
        . '&gsrsearch=' . urlencode($query)
        . '&gsrnamespace=6&gsrlimit=20&prop=imageinfo'
        . '&iiprop=' . urlencode('url|size|mime') . '&iiurlwidth=900&format=json';

    $json = curlGet($api);
    $pages = $json ? (json_decode($json, true)['query']['pages'] ?? []) : [];

    $i = count($existing);
    foreach ($pages as $page) {
        if ($i >= $count) break;

        $info = $page['imageinfo'][0] ?? null;
        if (!$info) continue;
        if (!in_array($info['mime'] ?? '', ['image/jpeg', 'image/png'], true)) continue;
        if (($info['width'] ?? 0) < 500 || ($info['height'] ?? 0) < 500) continue;

        $src = $info['thumburl'] ?? $info['url'] ?? null;
        if (!$src) continue;

        $ext = str_contains($info['url'], '.png') ? 'png' : 'jpg';
        $dest = "$dir/img-" . ($i + 1) . ".$ext";

        if (curlDownload($src, $dest)) {
            $i++;
            $downloaded++;
            echo "[ok] $folder -> " . basename($dest) . "\n";
            usleep(200000);
        } else {
            @unlink($dest);
        }
    }

    if ($i < $count) {
        $failed[] = "$folder ($i/$count)";
    }
}

echo "\nTerminé : $downloaded image(s) téléchargée(s).\n";
if ($failed) {
    echo "Dossiers incomplets : " . implode(', ', $failed) . "\n";
}
