<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alumno;
use App\Models\Grupo;
use App\Models\Incidencia;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;

class ReporteController extends Controller
{
    /**
     * Boleta de calificaciones por alumno
     */
    public function boletaAlumno(Alumno $alumno)
    {
        $alumno->load(['grupo', 'calificaciones.periodo', 'calificaciones.evaluacionPeriodo', 'asistencias']);
        $alumno->append(['promedio', 'porcentaje_asistencia']);

        $pdf = Pdf::loadView('reportes.boleta_alumno', [
            'alumno' => $alumno,
            'fecha'  => now()->format('d/m/Y'),
        ])->setPaper('letter', 'portrait');

        return $pdf->download("boleta_{$alumno->apellido}_{$alumno->nombre}.pdf");
    }

    /**
     * Reporte de grupo con todos los alumnos
     */
    public function reporteGrupo(Grupo $grupo)
    {
        $grupo->load(['alumnos' => fn($q) => $q->where('activo', true)->with(['calificaciones.periodo', 'calificaciones.evaluacionPeriodo']), 'periodos']);
        $alumnos = $grupo->alumnos->map(fn($a) => $a->append(['promedio', 'porcentaje_asistencia']));

        $pdf = Pdf::loadView('reportes.reporte_grupo', [
            'grupo'   => $grupo,
            'alumnos' => $alumnos,
            'fecha'   => now()->format('d/m/Y'),
        ])->setPaper('letter', 'landscape');

        return $pdf->download("reporte_{$grupo->nombre}.pdf");
    }

    /**
     * Reporte de incidencias
     */
    public function incidencias(Request $request)
    {
        $query = Incidencia::with('alumno.grupo')->orderByDesc('fecha');

        if ($request->has('grupo_id')) {
            $query->whereHas('alumno', fn($q) => $q->where('grupo_id', $request->grupo_id));
        }
        if ($request->has('alumno_id')) {
            $query->where('alumno_id', $request->alumno_id);
        }

        $incidencias = $query->get();

        $pdf = Pdf::loadView('reportes.incidencias', [
            'incidencias' => $incidencias,
            'fecha'       => now()->format('d/m/Y'),
        ])->setPaper('letter', 'portrait');

        return $pdf->download('reporte_incidencias.pdf');
    }
}
