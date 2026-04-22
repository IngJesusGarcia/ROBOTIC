<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EquipoAlumno extends Model
{
    use HasFactory;

    protected $table = 'equipo_alumno';
    protected $fillable = ['equipo_id', 'alumno_id', 'rol', 'responsabilidad'];

    public function equipo() { return $this->belongsTo(Equipo::class); }
    public function alumno() { return $this->belongsTo(Alumno::class); }
}
