<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ResultadoFinal extends Model
{
    use HasFactory;

    protected $table = 'resultados_finales';
    protected $fillable = ['alumno_id', 'periodo_id', 'promedio', 'explicacion', 'generado_ia'];

    public function alumno() { return $this->belongsTo(Alumno::class); }
    public function periodo() { return $this->belongsTo(Periodo::class); }
}
