<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Grupo;
use App\Models\Periodo;
use App\Models\Alumno;
use App\Models\ResultadoFinal;
use App\Models\Asistencia;
use App\Models\Incidencia;
use App\Services\CalculationService;
use App\Services\GeminiService;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class ReportController extends Controller
{
    protected $calc;
    protected $gemini;

    public function __construct(CalculationService $calc, GeminiService $gemini)
    {
        $this->calc = $calc;
        $this->gemini = $gemini;
    }

    public function boletaAlumno(Alumno $alumno, Periodo $periodo)
    {
        $grupo = $alumno->grupo;
        
        // Desglose de calificaciones
        $desglose = [];
        if ($grupo->nivel === 'secundaria') {
            foreach ($periodo->evaluacionesPeriodo as $eva) {
                $desglose[] = [
                    'nombre' => $eva->nombre,
                    'valor' => $this->calc->calcularParcial($alumno, $periodo, $eva)
                ];
            }
        }
        
        $promedio = ($grupo->nivel === 'secundaria') 
            ? $this->calc->calcularFinalSecundaria($alumno, $periodo)
            : $this->calc->calcularFinalPrepa($alumno, $periodo);

        $resultado = ResultadoFinal::where('alumno_id', $alumno->id)
            ->where('periodo_id', $periodo->id)
            ->first();

        $pdf = Pdf::loadView('reportes.boleta_alumno', compact('alumno', 'grupo', 'periodo', 'desglose', 'promedio', 'resultado'));
        return $pdf->stream("Boleta_{$alumno->nombre}.pdf");
    }

    public function boletaGrupo(Grupo $grupo, Periodo $periodo)
    {
        $alumnos = Alumno::where('grupo_id', $grupo->id)->get();
        $reporte = [];

        foreach ($alumnos as $alumno) {
            $promedio = ($grupo->nivel === 'secundaria') 
                ? $this->calc->calcularFinalSecundaria($alumno, $periodo)
                : $this->calc->calcularFinalPrepa($alumno, $periodo);

            $resultado = ResultadoFinal::where('alumno_id', $alumno->id)
                ->where('periodo_id', $periodo->id)
                ->first();

            $reporte[] = [
                'nombre' => $alumno->nombre,
                'promedio' => $promedio,
                'explicacion' => $resultado->explicacion ?? 'Sin explicación generada.'
            ];
        }

        $pdf = Pdf::loadView('reportes.reporte_grupo', compact('grupo', 'periodo', 'reporte'));
        return $pdf->stream("Reporte_Grupal_{$grupo->nombre}.pdf");
    }

    public function asistenciaAlumno(Alumno $alumno, Request $request)
    {
        $fechaInicio = $request->query('fecha_inicio', now()->startOfMonth()->toDateString());
        $fechaFin = $request->query('fecha_fin', now()->toDateString());

        $asistencias = $alumno->asistencias()
            ->whereBetween('fecha', [$fechaInicio, $fechaFin])
            ->orderBy('fecha', 'desc')
            ->get();

        $stats = $this->calculateAttendanceStats($asistencias);

        $pdf = Pdf::loadView('reportes.asistencia', [
            'alumno' => $alumno,
            'grupo' => $alumno->grupo,
            'asistencias' => $asistencias,
            'stats' => $stats,
            'fechaInicio' => $fechaInicio,
            'fechaFin' => $fechaFin,
            'tipo' => 'individual'
        ]);
        return $pdf->stream("Asistencia_{$alumno->nombre}.pdf");
    }

    public function asistenciaGrupo(Grupo $grupo, Request $request)
    {
        $fechaInicio = $request->query('fecha_inicio', now()->startOfMonth()->toDateString());
        $fechaFin = $request->query('fecha_fin', now()->toDateString());

        $alumnos = $grupo->alumnos;
        $reporte = [];

        foreach ($alumnos as $alumno) {
            $asis = $alumno->asistencias()
                ->whereBetween('fecha', [$fechaInicio, $fechaFin])
                ->get();
            $reporte[] = [
                'nombre' => $alumno->nombre,
                'stats' => $this->calculateAttendanceStats($asis)
            ];
        }

        $pdf = Pdf::loadView('reportes.asistencia', [
            'grupo' => $grupo,
            'reporte' => $reporte,
            'fechaInicio' => $fechaInicio,
            'fechaFin' => $fechaFin,
            'tipo' => 'grupal'
        ]);
        return $pdf->stream("Asistencia_Grupal_{$grupo->nombre}.pdf");
    }

    public function incidenciasAlumno(Alumno $alumno)
    {
        $incidencias = $alumno->incidencias()->orderBy('fecha', 'desc')->get();
        $pdf = Pdf::loadView('reportes.incidencias', [
            'alumno' => $alumno,
            'grupo' => $alumno->grupo,
            'incidencias' => $incidencias,
            'tipo' => 'individual'
        ]);
        return $pdf->stream("Incidencias_{$alumno->nombre}.pdf");
    }

    public function incidenciasGrupo(Grupo $grupo)
    {
        $incidencias = Incidencia::whereHas('alumno', function($q) use ($grupo) {
            $q->where('grupo_id', $grupo->id);
        })->with('alumno')->orderBy('fecha', 'desc')->get();

        $pdf = Pdf::loadView('reportes.incidencias', [
            'grupo' => $grupo,
            'incidencias' => $incidencias,
            'tipo' => 'grupal'
        ]);
        return $pdf->stream("Incidencias_Grupal_{$grupo->nombre}.pdf");
    }

    private function calculateAttendanceStats($asistencias)
    {
        $total = $asistencias->count();
        $presente = $asistencias->where('estado', 'presente')->count();
        $ausente = $asistencias->where('estado', 'ausente')->count();
        $retardo = $asistencias->where('estado', 'retardo')->count();
        $justificado = $asistencias->where('estado', 'justificado')->count();

        $porcentaje = $total > 0 
            ? round((($presente + $justificado + ($retardo * 0.5)) / $total) * 100, 2)
            : 0;

        return compact('total', 'presente', 'ausente', 'retardo', 'justificado', 'porcentaje');
    }
}
