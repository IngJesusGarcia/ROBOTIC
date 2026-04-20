<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Incidencia extends Model
{
    use HasFactory;

    protected $table    = 'incidencias';
    protected $fillable = [
        'alumno_id', 'tipo', 'gravedad', 'motivo',
        'descripcion_ia', 'fecha', 'enviado_whatsapp', 'fecha_envio_whatsapp'
    ];

    protected $casts = [
        'fecha'               => 'date',
        'fecha_envio_whatsapp'=> 'datetime',
        'enviado_whatsapp'    => 'boolean',
    ];

    public function alumno()
    {
        return $this->belongsTo(Alumno::class);
    }
}
