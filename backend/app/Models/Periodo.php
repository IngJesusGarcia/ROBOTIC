<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Periodo extends Model
{
    use HasFactory;

    protected $fillable = ['grupo_id', 'nombre', 'tipo', 'activo', 'fecha_inicio', 'fecha_fin'];

    protected $casts = [
        'activo' => 'boolean',
        'fecha_inicio' => 'date',
        'fecha_fin' => 'date'
    ];

    public function grupo()
    {
        return $this->belongsTo(Grupo::class);
    }

    public function evaluacionesPeriodo()
    {
        return $this->hasMany(EvaluacionPeriodo::class);
    }

    public function calificaciones()
    {
        return $this->hasMany(Calificacion::class);
    }

    public function formasEvaluar()
    {
        return $this->hasMany(FormaEvaluar::class);
    }
}
