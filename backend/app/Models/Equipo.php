<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Equipo extends Model
{
    use HasFactory;

    protected $fillable = ['grupo_id', 'nombre', 'proyecto_id'];

    public function grupo() { return $this->belongsTo(Grupo::class); }
    public function alumnos() { return $this->belongsToMany(Alumno::class, 'equipo_alumno')->withPivot('rol', 'responsabilidad'); }
}
