<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Proyecto extends Model
{
    use HasFactory;

    protected $fillable = ['grupo_id', 'nombre', 'descripcion', 'fecha_entrega', 'activo'];

    protected $casts = ['fecha_entrega' => 'date', 'activo' => 'boolean'];

    public function grupo()
    {
        return $this->belongsTo(Grupo::class);
    }

    public function rubricas()
    {
        return $this->hasMany(Rubrica::class);
    }
}
