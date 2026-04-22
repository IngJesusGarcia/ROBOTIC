<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EvaluacionPeriodo extends Model
{
    use HasFactory;

    protected $table = 'evaluaciones_periodo';
    protected $fillable = ['periodo_id', 'nombre'];

    public function periodo() { return $this->belongsTo(Periodo::class); }
    public function formasEvaluar() { return $this->hasMany(FormaEvaluar::class); }
    public function calificaciones() { return $this->hasMany(Calificacion::class); }
}
