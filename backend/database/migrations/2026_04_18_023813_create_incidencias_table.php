<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('incidencias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->enum('tipo', ['conducta', 'retardo', 'tarea', 'otro']);
            $table->enum('gravedad', ['leve', 'media', 'grave'])->default('leve');
            $table->text('motivo'); // texto del docente
            $table->text('descripcion_ia')->nullable(); // texto generado por Gemini
            $table->date('fecha');
            $table->boolean('enviado_whatsapp')->default(false);
            $table->dateTime('fecha_envio_whatsapp')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('incidencias');
    }
};
