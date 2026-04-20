<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('calificaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('periodo_id')->constrained('periodos')->onDelete('cascade');
            $table->foreignId('evaluacion_periodo_id')->nullable()->constrained('evaluaciones_periodo')->onDelete('cascade');
            
            // FK nueva para Forma de Evaluar
            $table->foreignId('forma_evaluar_id')->nullable()->constrained('formas_evaluar')->onDelete('cascade');
            
            $table->decimal('valor', 5, 2)->default(0); // Calificación de 0-10 por el criterio. DECIMAL(5,2)
            $table->enum('tipo', ['parcial', 'final'])->default('parcial');
            
            // Campos de IA
            $table->text('explicacion')->nullable();
            $table->boolean('generado_ia')->default(false);
            
            $table->text('observaciones')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('calificaciones');
    }
};
