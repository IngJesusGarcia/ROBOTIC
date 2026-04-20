<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grupos', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('materia'); // Robótica / Informática y TIC
            $table->enum('nivel', ['secundaria', 'preparatoria']);
            $table->string('grado')->nullable(); // 1°, 2°, 3°
            $table->string('ciclo_escolar'); // 2024-2025
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('grupos');
    }
};
