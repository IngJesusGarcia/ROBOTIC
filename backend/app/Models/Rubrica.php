<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Rubrica extends Model
{
    use HasFactory;

    protected $fillable = ['proyecto_id', 'criterio', 'nivel', 'descripcion', 'puntos_maximos'];

    public function proyecto()
    {
        return $this->belongsTo(Proyecto::class);
    }

    public function calificaciones()
    {
        return $this->hasMany(CalificacionProyecto::class);
    }
}
