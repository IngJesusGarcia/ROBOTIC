<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Alumno extends Model
{
    use HasFactory;

    protected $fillable = ['nombre', 'apellido', 'grupo_id', 'nombre_padre', 'telefono_padre', 'activo'];

    protected $casts = ['activo' => 'boolean'];

    protected $appends = ['nombre_completo'];

    public function grupo()
    {
        return $this->belongsTo(Grupo::class);
    }

    public function asistencias()
    {
        return $this->hasMany(Asistencia::class);
    }

    public function calificaciones()
    {
        return $this->hasMany(Calificacion::class);
    }

    public function incidencias()
    {
        return $this->hasMany(Incidencia::class);
    }

    public function calificacionesProyecto()
    {
        return $this->hasMany(CalificacionProyecto::class);
    }

    public function getNombreCompletoAttribute()
    {
        return "{$this->nombre} {$this->apellido}";
    }

    public function getPromedioAttribute()
    {
        $grupo = $this->grupo;
        if (!$grupo) return 0;
        
        $calificaciones = $this->calificaciones()->with('formaEvaluar')->get();
        if ($calificaciones->isEmpty()) return 0;

        $calsPorPeriodo = $calificaciones->groupBy('periodo_id');
        $sumaTotal = 0;
        $periodosValidos = 0;

        foreach ($calsPorPeriodo as $periodoId => $cals) {
            
            if ($grupo->nivel === 'secundaria') {
                // Secundaria: agrupar por parcial (evaluacion_periodo_id)
                $calsPorParcial = $cals->groupBy('evaluacion_periodo_id');
                $sumaParciales = 0;
                $contadorP = 0;
                
                foreach ($calsPorParcial as $evPeriodoId => $calsParcial) {
                    if (!$evPeriodoId) continue; // Ignorar si no tiene parcial en secundaria
                    
                    $notaParcial = 0;
                    foreach ($calsParcial as $cal) {
                        $peso = $cal->formaEvaluar ? ($cal->formaEvaluar->porcentaje / 100) : 1; 
                        $notaParcial += ($cal->valor * $peso);
                    }
                    $sumaParciales += $notaParcial;
                    $contadorP++;
                }

                if ($contadorP > 0) {
                    $sumaTotal += ($sumaParciales / $contadorP);
                    $periodosValidos++;
                }
            } else {
                // Preparatoria: Un solo bloque o bimestral (evaluacion_periodo_id es null)
                $notaBimestre = 0;
                foreach ($cals as $cal) {
                    $peso = $cal->formaEvaluar ? ($cal->formaEvaluar->porcentaje / 100) : 1;
                    $notaBimestre += ($cal->valor * $peso);
                }
                
                $sumaTotal += $notaBimestre;
                $periodosValidos++;
            }
        }

        if ($periodosValidos == 0) return 0;
        return round($sumaTotal / $periodosValidos, 2);
    }

    /**
     * Porcentaje de asistencia
     */
    public function getPorcentajeAsistenciaAttribute()
    {
        $total = $this->asistencias()->count();
        if ($total == 0) return 100;
        $presentes = $this->asistencias()->where('estado', 'presente')->count();
        return round(($presentes / $total) * 100, 1);
    }
}
