<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Grupo;
use App\Models\Alumno;
use App\Models\Periodo;
use App\Models\EvaluacionPeriodo;
use App\Models\FormaEvaluar;
use App\Models\Calificacion;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── 5 Grupos ──────────────────────────────────────────
        $grupos = [
            ['nombre' => '1° A Robótica',   'materia' => 'Robótica',            'nivel' => 'secundaria',   'grado' => '1°', 'ciclo_escolar' => '2024-2025'],
            ['nombre' => '2° B Robótica',   'materia' => 'Robótica',            'nivel' => 'secundaria',   'grado' => '2°', 'ciclo_escolar' => '2024-2025'],
            ['nombre' => '3° C Robótica',   'materia' => 'Robótica',            'nivel' => 'secundaria',   'grado' => '3°', 'ciclo_escolar' => '2024-2025'],
            ['nombre' => '1° TIC',          'materia' => 'Informática y TIC',   'nivel' => 'preparatoria', 'grado' => '1°', 'ciclo_escolar' => '2024-2025'],
            ['nombre' => '2° TIC',          'materia' => 'Informática y TIC',   'nivel' => 'preparatoria', 'grado' => '2°', 'ciclo_escolar' => '2024-2025'],
        ];

        foreach ($grupos as $g) {
            $grupo = Grupo::create($g);

            // Periodos y Calificaciones base con Nuevas Formas de Evaluar
            if ($grupo->nivel === 'secundaria') {
                $periodo = Periodo::create([
                    'grupo_id' => $grupo->id,
                    'nombre' => 'Trimestre 1',
                    'tipo' => 'trimestre',
                    'activo' => true,
                    'fecha_inicio' => Carbon::now()->subMonths(2),
                    'fecha_fin' => Carbon::now()->addMonth()
                ]);
                $p1 = EvaluacionPeriodo::create(['periodo_id' => $periodo->id, 'nombre' => 'Parcial 1']);
                $p2 = EvaluacionPeriodo::create(['periodo_id' => $periodo->id, 'nombre' => 'Parcial 2']);

                // Formas Evaluar P1
                FormaEvaluar::create(['grupo_id' => $grupo->id, 'periodo_id' => $periodo->id, 'evaluacion_periodo_id' => $p1->id, 'tipo' => 'examen', 'nombre' => 'Examen P1', 'porcentaje' => 40]);
                FormaEvaluar::create(['grupo_id' => $grupo->id, 'periodo_id' => $periodo->id, 'evaluacion_periodo_id' => $p1->id, 'tipo' => 'proyecto', 'nombre' => 'Proyecto Bloque 1', 'porcentaje' => 60]);
                
                // Formas Evaluar P2
                FormaEvaluar::create(['grupo_id' => $grupo->id, 'periodo_id' => $periodo->id, 'evaluacion_periodo_id' => $p2->id, 'tipo' => 'examen', 'nombre' => 'Examen P2', 'porcentaje' => 50]);
                FormaEvaluar::create(['grupo_id' => $grupo->id, 'periodo_id' => $periodo->id, 'evaluacion_periodo_id' => $p2->id, 'tipo' => 'proyecto', 'nombre' => 'Proyecto Integrador', 'porcentaje' => 50]);

            } else {
                $periodo = Periodo::create([
                    'grupo_id' => $grupo->id,
                    'nombre' => 'Bimestre 1',
                    'tipo' => 'bimestre',
                    'activo' => true,
                    'fecha_inicio' => Carbon::now()->subMonths(1),
                    'fecha_fin' => Carbon::now()->addMonth()
                ]);

                FormaEvaluar::create(['grupo_id' => $grupo->id, 'periodo_id' => $periodo->id, 'evaluacion_periodo_id' => null, 'tipo' => 'examen', 'nombre' => 'Examen Bimestral', 'porcentaje' => 50]);
                FormaEvaluar::create(['grupo_id' => $grupo->id, 'periodo_id' => $periodo->id, 'evaluacion_periodo_id' => null, 'tipo' => 'proyecto', 'nombre' => 'Proyecto Final', 'porcentaje' => 50]);
            }
        }

        $this->command->info('✅ Datos de ejemplo actualizados al esquema de Formas de Evaluar.');
    }
}
