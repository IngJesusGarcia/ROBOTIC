<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Periodo extends Model
{
    use HasFactory;

    protected $fillable = ['grupo_id', 'nombre', 'tipo', 'fecha_inicio', 'fecha_fin', 'orden', 'activo'];

    public function grupo() { return $this->belongsTo(Grupo::class); }
    public function evaluacionesPeriodo() { return $this->hasMany(EvaluacionPeriodo::class); }
    public function formasEvaluar() { return $this->hasMany(FormaEvaluar::class); }
    public function calificaciones() { return $this->hasMany(Calificacion::class); }
    public function resultadosFinales() { return $this->hasMany(ResultadoFinal::class); }
}
