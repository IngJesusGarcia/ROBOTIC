<?php

namespace App\Services;

use App\Models\Alumno;
use App\Models\Periodo;
use App\Models\EvaluacionPeriodo;
use App\Models\Calificacion;

class CalculationService
{
    /**
     * Calcula la calificación de un parcial específico (para secundaria).
     */
    public function calcularParcial(Alumno $alumno, Periodo $periodo, EvaluacionPeriodo $evaluacionPeriodo)
    {
        $calificaciones = Calificacion::where('alumno_id', $alumno->id)
            ->where('periodo_id', $periodo->id)
            ->where('evaluacion_periodo_id', $evaluacionPeriodo->id)
            ->with('formaEvaluar')
            ->get();

        $sumaPonderada = 0;
        foreach ($calificaciones as $calificacion) {
            $porcentaje = $calificacion->formaEvaluar->porcentaje / 100;
            $sumaPonderada += $calificacion->valor * $porcentaje;
        }

        return round($sumaPonderada, 2);
    }

    /**
     * Promedio final para secundaria: (Parcial 1 + Parcial 2) / 2
     */
    public function calcularFinalSecundaria(Alumno $alumno, Periodo $periodo)
    {
        $parciales = EvaluacionPeriodo::where('periodo_id', $periodo->id)->get();
        if ($parciales->count() === 0) return 0;

        $sumaParciales = 0;
        foreach ($parciales as $parcial) {
            $sumaParciales += $this->calcularParcial($alumno, $periodo, $parcial);
        }

        return round($sumaParciales / $parciales->count(), 2);
    }

    /**
     * Calificación directa para preparatoria.
     */
    public function calcularFinalPrepa(Alumno $alumno, Periodo $periodo)
    {
        $calificaciones = Calificacion::where('alumno_id', $alumno->id)
            ->where('periodo_id', $periodo->id)
            ->with('formaEvaluar')
            ->get();

        $sumaPonderada = 0;
        foreach ($calificaciones as $calificacion) {
            $porcentaje = $calificacion->formaEvaluar->porcentaje / 100;
            $sumaPonderada += $calificacion->valor * $porcentaje;
        }

        return round($sumaPonderada, 2);
    }
}
