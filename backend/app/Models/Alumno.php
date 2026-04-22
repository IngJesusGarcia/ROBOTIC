<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Alumno extends Model
{
    use HasFactory;

    protected $fillable = ['nombre', 'grupo_id', 'nombre_padre', 'telefono_padre', 'activo'];

    public function grupo() { return $this->belongsTo(Grupo::class); }
    public function calificaciones() { return $this->hasMany(Calificacion::class); }
    public function asistencias() { return $this->hasMany(Asistencia::class); }
    public function incidencias() { return $this->hasMany(Incidencia::class); }
    public function equipos() { return $this->belongsToMany(Equipo::class, 'equipo_alumno')->withPivot('rol', 'responsabilidad'); }
}
