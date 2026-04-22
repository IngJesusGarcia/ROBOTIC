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
            $table->string('materia');
            $table->string('grado');
            $table->enum('nivel', ['secundaria', 'preparatoria']);
            $table->string('ciclo_escolar');
            $table->timestamps();
        });

        Schema::create('alumnos', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->foreignId('grupo_id')->constrained('grupos')->onDelete('cascade');
            $table->string('nombre_padre')->nullable();
            $table->string('telefono_padre')->nullable();
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });

        Schema::create('periodos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('grupo_id')->constrained('grupos')->onDelete('cascade');
            $table->string('nombre');
            $table->enum('tipo', ['trimestre', 'bimestre']);
            $table->date('fecha_inicio');
            $table->date('fecha_fin');
            $table->integer('orden')->default(1);
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });

        Schema::create('evaluaciones_periodo', function (Blueprint $table) {
            $table->id();
            $table->foreignId('periodo_id')->constrained('periodos')->onDelete('cascade');
            $table->string('nombre');
            $table->timestamps();
        });

        Schema::create('formas_evaluar', function (Blueprint $table) {
            $table->id();
            $table->foreignId('grupo_id')->constrained('grupos')->onDelete('cascade');
            $table->foreignId('periodo_id')->constrained('periodos')->onDelete('cascade');
            $table->foreignId('evaluacion_periodo_id')->nullable()->constrained('evaluaciones_periodo')->onDelete('cascade');
            $table->enum('tipo', ['examen', 'rubrica', 'lista_cotejo', 'proyecto', 'autoevaluacion', 'observacion']);
            $table->string('nombre');
            $table->decimal('porcentaje', 5, 2);
            $table->timestamps();
        });

        Schema::create('calificaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('forma_evaluar_id')->constrained('formas_evaluar')->onDelete('cascade');
            $table->foreignId('periodo_id')->constrained('periodos')->onDelete('cascade');
            $table->foreignId('evaluacion_periodo_id')->nullable()->constrained('evaluaciones_periodo')->onDelete('cascade');
            $table->decimal('valor', 5, 2);
            $table->timestamps();
        });

        Schema::create('resultados_finales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->foreignId('periodo_id')->constrained('periodos')->onDelete('cascade');
            $table->decimal('promedio', 5, 2);
            $table->text('explicacion')->nullable();
            $table->boolean('generado_ia')->default(false);
            $table->timestamps();
        });

        Schema::create('asistencias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->date('fecha');
            $table->enum('estado', ['presente', 'ausente', 'retardo', 'justificado']);
            $table->timestamps();
        });

        Schema::create('incidencias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->string('tipo');
            $table->text('motivo');
            $table->text('descripcion_ia')->nullable();
            $table->enum('gravedad', ['leve', 'media', 'grave']);
            $table->date('fecha');
            $table->boolean('enviado_whatsapp')->default(false);
            $table->timestamp('fecha_envio_whatsapp')->nullable();
            $table->timestamps();
        });

        Schema::create('planeaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('grupo_id')->constrained('grupos')->onDelete('cascade');
            $table->string('materia');
            $table->string('grado');
            $table->string('tema');
            $table->text('inicio')->nullable();
            $table->text('desarrollo')->nullable();
            $table->text('cierre')->nullable();
            $table->enum('estatus', ['borrador', 'final'])->default('borrador');
            $table->date('fecha');
            $table->timestamps();
        });

        Schema::create('equipos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('grupo_id')->constrained('grupos')->onDelete('cascade');
            $table->string('nombre');
            $table->unsignedBigInteger('proyecto_id')->nullable(); // Reference to an external project if needed
            $table->timestamps();
        });

        Schema::create('equipo_alumno', function (Blueprint $table) {
            $table->id();
            $table->foreignId('equipo_id')->constrained('equipos')->onDelete('cascade');
            $table->foreignId('alumno_id')->constrained('alumnos')->onDelete('cascade');
            $table->string('rol')->nullable();
            $table->text('responsabilidad')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('equipo_alumno');
        Schema::dropIfExists('equipos');
        Schema::dropIfExists('planeaciones');
        Schema::dropIfExists('incidencias');
        Schema::dropIfExists('asistencias');
        Schema::dropIfExists('resultados_finales');
        Schema::dropIfExists('calificaciones');
        Schema::dropIfExists('formas_evaluar');
        Schema::dropIfExists('evaluaciones_periodo');
        Schema::dropIfExists('periodos');
        Schema::dropIfExists('alumnos');
        Schema::dropIfExists('grupos');
    }
};
