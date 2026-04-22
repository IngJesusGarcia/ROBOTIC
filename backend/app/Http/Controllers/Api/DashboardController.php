<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alumno;
use App\Models\Asistencia;
use App\Models\Incidencia;
use App\Models\Calificacion;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index()
    {
        $totalAlumnos = Alumno::where('activo', true)->count();
        
        // Promedio Real (total de todas las calificaciones entre cantidad)
        $promedioGeneral = Calificacion::avg('valor') ?? 0;

        // Asistencia hoy o general
        $totalAsistencias = Asistencia::count();
        $presentes = Asistencia::where('estado', 'presente')->count();
        $porcentajeAsistencia = $totalAsistencias > 0 ? ($presentes / $totalAsistencias) * 100 : 0;

        // Incidencias totales
        $totalIncidencias = Incidencia::count();
        $incidenciasGraves = Incidencia::where('gravedad', 'grave')->count();

        return response()->json([
            'kpis' => [
                'total_alumnos' => $totalAlumnos,
                'promedio_general' => round($promedioGeneral, 2),
                'porcentaje_asistencia' => round($porcentajeAsistencia, 2),
                'total_incidencias' => $totalIncidencias,
                'incidencias_graves' => $incidenciasGraves,
            ]
        ]);
    }
}
