<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Calificacion extends Model
{
    use HasFactory;

    protected $table = 'calificaciones';
    protected $fillable = ['alumno_id', 'forma_evaluar_id', 'periodo_id', 'evaluacion_periodo_id', 'valor'];

    public function alumno() { return $this->belongsTo(Alumno::class); }
    public function formaEvaluar() { return $this->belongsTo(FormaEvaluar::class); }
    public function periodo() { return $this->belongsTo(Periodo::class); }
    public function evaluacionPeriodo() { return $this->belongsTo(EvaluacionPeriodo::class); }
}
