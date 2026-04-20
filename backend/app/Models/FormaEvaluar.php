<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FormaEvaluar extends Model
{
    use HasFactory;

    protected $table = 'formas_evaluar';

    protected $fillable = [
        'grupo_id',
        'periodo_id',
        'evaluacion_periodo_id',
        'tipo',
        'nombre',
        'porcentaje'
    ];

    public function grupo()
    {
        return $this->belongsTo(Grupo::class);
    }

    public function periodo()
    {
        return $this->belongsTo(Periodo::class);
    }

    public function evaluacionPeriodo()
    {
        return $this->belongsTo(EvaluacionPeriodo::class);
    }

    public function calificaciones()
    {
        return $this->hasMany(Calificacion::class);
    }
}
