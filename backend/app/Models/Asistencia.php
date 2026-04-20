<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Asistencia extends Model
{
    use HasFactory;

    protected $table    = 'asistencias';
    protected $fillable = ['alumno_id', 'fecha', 'estado', 'observaciones'];

    protected $casts = ['fecha' => 'date'];

    public function alumno()
    {
        return $this->belongsTo(Alumno::class);
    }
}
