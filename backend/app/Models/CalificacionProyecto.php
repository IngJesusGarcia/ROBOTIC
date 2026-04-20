<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CalificacionProyecto extends Model
{
    use HasFactory;

    protected $table = 'calificaciones_proyecto';
    protected $fillable = ['alumno_id', 'rubrica_id', 'puntos_obtenidos'];

    public function alumno()
    {
        return $this->belongsTo(Alumno::class);
    }

    public function rubrica()
    {
        return $this->belongsTo(Rubrica::class);
    }
}
