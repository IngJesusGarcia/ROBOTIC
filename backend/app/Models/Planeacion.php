<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Planeacion extends Model
{
    use HasFactory;

    protected $table = 'planeaciones';

    protected $fillable = ['grupo_id', 'materia', 'grado', 'tema', 'inicio', 'desarrollo', 'cierre', 'fecha', 'estatus'];

    protected $casts = [
        'fecha' => 'date',
    ];

    public function grupo()
    {
        return $this->belongsTo(Grupo::class);
    }
}
