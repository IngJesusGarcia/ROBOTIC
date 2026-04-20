<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Calificacion;
use App\Models\Alumno;
use App\Models\Periodo;
use App\Services\GeminiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CalificacionController extends Controller
{
    public function porAlumno(Alumno $alumno)
    {
        $calificaciones = $alumno->calificaciones()->with(['periodo', 'evaluacionPeriodo'])->get();
        return response()->json([
            'alumno'         => $alumno->nombre_completo,
            'calificaciones' => $calificaciones,
            'promedio'       => $alumno->promedio,
        ]);
    }

    public function porGrupo(Request $request)
    {
        $request->validate(['grupo_id' => 'required|exists:grupos,id']);

        $alumnos = Alumno::where('grupo_id', $request->grupo_id)
            ->where('activo', true)
            ->with(['calificaciones.periodo', 'calificaciones.evaluacionPeriodo'])
            ->orderBy('apellido')
            ->get()
            ->map(fn($a) => [
                'id'             => $a->id,
                'nombre'         => $a->nombre_completo,
                'calificaciones' => $a->calificaciones,
                'promedio'       => $a->promedio,
            ]);

        $periodos = Periodo::where('grupo_id', $request->grupo_id)
            ->with('evaluacionesPeriodo')
            ->get();

        return response()->json([
            'alumnos'  => $alumnos,
            'periodos' => $periodos,
        ]);
    }

    public function bulkStore(Request $request)
    {
        $request->validate([
            'periodo_id'                       => 'required|exists:periodos,id',
            'calificaciones'                   => 'required|array',
            'calificaciones.*.alumno_id'       => 'required|exists:alumnos,id',
            'calificaciones.*.forma_evaluar_id'=> 'required|exists:formas_evaluar,id',
            'calificaciones.*.evaluacion_periodo_id' => 'nullable|exists:evaluaciones_periodo,id',
            'calificaciones.*.valor'           => 'required|numeric|min:0|max:10',
        ]);

        $periodo = Periodo::find($request->periodo_id);

        DB::transaction(function () use ($request, $periodo) {
            foreach ($request->calificaciones as $item) {
                $condiciones = [
                    'alumno_id' => $item['alumno_id'],
                    'periodo_id' => $periodo->id,
                    'forma_evaluar_id' => $item['forma_evaluar_id'],
                    'evaluacion_periodo_id' => $item['evaluacion_periodo_id'] ?? null,
                ];

                $tipo = isset($item['evaluacion_periodo_id']) && $item['evaluacion_periodo_id'] ? 'parcial' : 'final';

                Calificacion::updateOrCreate(
                    $condiciones,
                    [
                        'valor' => $item['valor'],
                        'tipo' => $tipo
                    ]
                );
            }
        });

        return response()->json(['message' => 'Calificaciones guardadas correctamente.']);
    }

    public function generarExplicacion(Request $request, GeminiService $gemini)
    {
        $request->validate([
            'alumno_id' => 'required|exists:alumnos,id',
            'periodo_id' => 'required|exists:periodos,id',
        ]);

        $alumno = Alumno::find($request->alumno_id);
        $grupo = $alumno->grupo;
        $calificaciones = Calificacion::where('alumno_id', $alumno->id)
            ->where('periodo_id', $request->periodo_id)
            ->with('evaluacionPeriodo')
            ->get();

        $datos = [];
        if ($grupo->nivel === 'secundaria') {
            if ($calificaciones->count() < 2) {
                return response()->json(['error' => 'No se puede generar. Faltan notas de parciales.'], 400);
            }
            foreach ($calificaciones as $c) {
                if ($c->evaluacionPeriodo && str_contains(strtolower($c->evaluacionPeriodo->nombre), '1')) {
                    $datos['p1'] = $c->valor;
                } else {
                    $datos['p2'] = $c->valor;
                }
            }
        } else {
            if ($calificaciones->isEmpty()) {
                return response()->json(['error' => 'No hay calificación capturada.'], 400);
            }
            $datos['final'] = $calificaciones->first()->valor;
        }

        $explicacion = $gemini->generarExplicacion($alumno->nombre_completo, $grupo->nivel, $datos, $alumno->promedio);

        // Guardar en la base de datos (lo guardamos en el primer registro que encontremos o en el final si es prepa)
        $cal = $calificaciones->first();
        if ($cal && $explicacion) {
            $cal->update([
                'explicacion' => $explicacion,
                'generado_ia' => true
            ]);
        }

        return response()->json(['explicacion' => $explicacion]);
    }
}
