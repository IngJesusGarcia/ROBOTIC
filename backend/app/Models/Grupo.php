<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Grupo extends Model
{
    use HasFactory;

    protected $fillable = ['nombre', 'materia', 'nivel', 'grado', 'ciclo_escolar', 'activo'];

    protected $casts = ['activo' => 'boolean'];

    public function alumnos()
    {
        return $this->hasMany(Alumno::class);
    }

    public function periodos()
    {
        return $this->hasMany(Periodo::class);
    }

    public function planeaciones()
    {
        return $this->hasMany(Planeacion::class);
    }

    public function formasEvaluar()
    {
        return $this->hasMany(FormaEvaluar::class);
    }

    public function proyectos()
    {
        return $this->hasMany(Proyecto::class);
    }

    public function getPromedioAttribute()
    {
        $alumnos = $this->alumnos()->where('activo', true)->get();
        if ($alumnos->isEmpty()) return 0;

        $suma = $alumnos->sum(function ($alumno) {
            return $alumno->promedio;
        });

        return round($suma / $alumnos->count(), 2);
    }
}
