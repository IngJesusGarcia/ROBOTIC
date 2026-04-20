<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alumnos', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('apellido');
            $table->foreignId('grupo_id')->constrained('grupos')->onDelete('cascade');
            $table->string('nombre_padre')->nullable();
            $table->string('telefono_padre')->nullable(); // formato internacional +52...
            $table->boolean('activo')->default(true); // soft delete lógico
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alumnos');
    }
};
