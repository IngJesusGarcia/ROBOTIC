<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Equipo;
use App\Models\EquipoAlumno;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EquipoController extends Controller
{
    public function index(Request $request)
    {
        $query = Equipo::with('alumnos');
        if ($request->has('grupo_id')) {
            $query->where('grupo_id', $request->grupo_id);
        }
        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'nombre' => 'required|string',
            'alumnos' => 'array',
            'alumnos.*.id' => 'required|exists:alumnos,id',
            'alumnos.*.rol' => 'nullable|string',
            'alumnos.*.responsabilidad' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($request) {
            $equipo = Equipo::create([
                'grupo_id' => $request->grupo_id,
                'nombre' => $request->nombre,
            ]);

            if ($request->has('alumnos')) {
                foreach ($request->alumnos as $al) {
                    EquipoAlumno::create([
                        'equipo_id' => $equipo->id,
                        'alumno_id' => $al['id'],
                        'rol' => $al['rol'] ?? null,
                        'responsabilidad' => $al['responsabilidad'] ?? null,
                    ]);
                }
            }

            return $equipo->load('alumnos');
        });
    }

    public function destroy(Equipo $equipo)
    {
        $equipo->delete();
        return response()->json(['message' => 'Equipo eliminado']);
    }
}
