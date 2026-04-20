<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('planeaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('grupo_id')->constrained('grupos')->onDelete('cascade');
            $table->string('materia');
            $table->string('grado');
            $table->string('tema');
            $table->text('inicio')->nullable();
            $table->text('desarrollo')->nullable();
            $table->text('cierre')->nullable();
            $table->date('fecha')->nullable();
            $table->enum('estatus', ['borrador', 'final'])->default('borrador');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('planeaciones');
    }
};
