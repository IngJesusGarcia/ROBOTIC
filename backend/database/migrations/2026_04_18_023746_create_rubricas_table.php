<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rubricas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proyecto_id')->constrained('proyectos')->onDelete('cascade');
            $table->string('criterio'); // Ej: Diseño, Funcionalidad
            $table->string('nivel'); // Ej: Excelente, Bueno, Regular
            $table->text('descripcion')->nullable();
            $table->integer('puntos_maximos')->default(10);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rubricas');
    }
};
