<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('formas_evaluar', function (Blueprint $table) {
            $table->id();
            $table->foreignId('grupo_id')->constrained('grupos')->onDelete('cascade');
            $table->foreignId('periodo_id')->constrained('periodos')->onDelete('cascade');
            $table->foreignId('evaluacion_periodo_id')->nullable()->constrained('evaluaciones_periodo')->onDelete('cascade');
            
            $table->enum('tipo', [
                'examen',
                'rubrica',
                'lista_cotejo',
                'proyecto',
                'autoevaluacion',
                'observacion'
            ]);
            $table->string('nombre');
            $table->integer('porcentaje');
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('formas_evaluar');
    }
};
