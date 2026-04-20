<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Services\GeminiService;

$gemini = app(GeminiService::class);
$texto = $gemini->generarTextoIncidencia(
    'Ana Martínez García',
    'retardo',
    'La alumna llegó 25 minutos tarde sin ninguna justificación al docente.',
    'leve'
);

echo $texto . "\n";
