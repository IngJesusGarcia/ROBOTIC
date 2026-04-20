<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('calificaciones_proyecto', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('rubrica_id')->constrained('rubricas')->onDelete('cascade');
            $table->integer('puntos_obtenidos')->default(0);
            $table->timestamps();

            $table->unique(['alumno_id', 'rubrica_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('calificaciones_proyecto');
    }
};
