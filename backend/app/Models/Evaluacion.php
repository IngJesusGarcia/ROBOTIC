<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Evaluacion extends Model
{
    use HasFactory;

    protected $table    = 'evaluaciones';
    protected $fillable = ['grupo_id', 'nombre', 'porcentaje', 'periodo'];

    protected $casts = ['porcentaje' => 'float'];

    public function grupo()
    {
        return $this->belongsTo(Grupo::class);
    }

    public function calificaciones()
    {
        return $this->hasMany(Calificacion::class);
    }
}
