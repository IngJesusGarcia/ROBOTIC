<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Incidencia extends Model
{
    use HasFactory;

    protected $fillable = ['alumno_id', 'tipo', 'motivo', 'descripcion_ia', 'gravedad', 'fecha', 'enviado_whatsapp', 'fecha_envio_whatsapp'];

    protected $casts = [
        'enviado_whatsapp' => 'boolean',
        'fecha_envio_whatsapp' => 'datetime',
    ];

    public function alumno() { return $this->belongsTo(Alumno::class); }
}
