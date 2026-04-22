<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Grupo extends Model
{
    use HasFactory;

    protected $fillable = ['nombre', 'materia', 'grado', 'nivel', 'ciclo_escolar'];

    public function alumnos() { return $this->hasMany(Alumno::class); }
    public function periodos() { return $this->hasMany(Periodo::class); }
    public function formasEvaluar() { return $this->hasMany(FormaEvaluar::class); }
    public function planeaciones() { return $this->hasMany(Planeacion::class); }
    public function equipos() { return $this->hasMany(Equipo::class); }
}
