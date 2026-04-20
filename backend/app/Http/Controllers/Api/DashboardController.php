<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Grupo;
use App\Models\Alumno;
use App\Models\Asistencia;
use App\Models\Incidencia;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        // Stats generales
        $totalAlumnos    = Alumno::where('activo', true)->count();
        $totalGrupos     = Grupo::where('activo', true)->count();
        $totalIncidencias= Incidencia::whereMonth('fecha', now()->month)->count();

        // Asistencia hoy
        $hoy         = now()->toDateString();
        $asistenciaHoy = Asistencia::where('fecha', $hoy)->get();
        $presentes   = $asistenciaHoy->where('estado', 'presente')->count();
        $faltas      = $asistenciaHoy->where('estado', 'falta')->count();
        $retardos    = $asistenciaHoy->where('estado', 'retardo')->count();

        // Promedio por grupo
        $grupos = Grupo::where('activo', true)->with(['alumnos' => function($q) {
            $q->where('activo', true)->with(['calificaciones.periodo', 'calificaciones.evaluacionPeriodo']);
        }])->get()->map(function ($grupo) {
            $alumnos = $grupo->alumnos;
            $promedio = $alumnos->isEmpty() ? 0 : round($alumnos->avg(fn($a) => $a->promedio), 2);
            return [
                'id'       => $grupo->id,
                'nombre'   => $grupo->nombre,
                'materia'  => $grupo->materia,
                'alumnos'  => $alumnos->count(),
                'promedio' => $promedio,
            ];
        });

        // Alertas: alumnos con riesgo (promedio < 6 o asistencia < 70%)
        $alertas = Alumno::where('activo', true)
            ->with(['calificaciones.periodo', 'calificaciones.evaluacionPeriodo', 'asistencias', 'grupo'])
            ->get()
            ->filter(function ($alumno) {
                return $alumno->promedio < 6 || $alumno->porcentaje_asistencia < 70;
            })
            ->map(function ($alumno) {
                return [
                    'id'           => $alumno->id,
                    'nombre'       => $alumno->nombre_completo,
                    'grupo'        => $alumno->grupo?->nombre,
                    'promedio'     => $alumno->promedio,
                    'asistencia'   => $alumno->porcentaje_asistencia,
                    'tipo_alerta'  => $alumno->promedio < 6 ? 'calificacion' : 'asistencia',
                ];
            })
            ->values()
            ->take(10);

        // Top alumnos con más incidencias este mes
        $topIncidencias = DB::table('incidencias')
            ->join('alumnos', 'incidencias.alumno_id', '=', 'alumnos.id')
            ->selectRaw('alumnos.id, CONCAT(alumnos.nombre, " ", alumnos.apellido) as nombre, COUNT(*) as total')
            ->whereMonth('incidencias.fecha', now()->month)
            ->groupBy('alumnos.id', 'alumnos.nombre', 'alumnos.apellido')
            ->orderByDesc('total')
            ->limit(5)
            ->get();

        // Asistencia por grupo (porcentaje este mes)
        $asistenciaGrupos = Grupo::where('activo', true)->with(['alumnos.asistencias' => function($q) {
            $q->whereMonth('fecha', now()->month);
        }])->get()->map(function ($grupo) {
            $totalRegistros = $grupo->alumnos->sum(fn($a) => $a->asistencias->count());
            $presentes = $grupo->alumnos->sum(fn($a) => $a->asistencias->where('estado', 'presente')->count());
            $pct = $totalRegistros > 0 ? round(($presentes / $totalRegistros) * 100, 1) : 0;
            return ['nombre' => $grupo->nombre, 'porcentaje' => $pct];
        });

        return response()->json([
            'stats' => [
                'total_alumnos'     => $totalAlumnos,
                'total_grupos'      => $totalGrupos,
                'incidencias_mes'   => $totalIncidencias,
                'presentes_hoy'     => $presentes,
                'faltas_hoy'        => $faltas,
                'retardos_hoy'      => $retardos,
            ],
            'grupos'             => $grupos,
            'alertas'            => $alertas,
            'top_incidencias'    => $topIncidencias,
            'asistencia_grupos'  => $asistenciaGrupos,
        ]);
    }
}
