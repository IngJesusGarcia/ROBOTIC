<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alumno;
use Illuminate\Http\Request;

class AlumnoController extends Controller
{
    public function index(Request $request)
    {
        $query = Alumno::query();
        if ($request->has('grupo_id')) {
            $query->where('grupo_id', $request->grupo_id);
        }
        return response()->json($query->orderBy('nombre')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre' => 'required|string',
            'grupo_id' => 'required|exists:grupos,id',
            'nombre_padre' => 'nullable|string',
            'telefono_padre' => 'nullable|string',
            'activo' => 'boolean',
        ]);
        return response()->json(Alumno::create($data));
    }

    public function show(Alumno $alumno) { return response()->json($alumno); }

    public function update(Request $request, Alumno $alumno)
    {
        $data = $request->validate([
            'nombre' => 'string',
            'grupo_id' => 'exists:grupos,id',
            'nombre_padre' => 'nullable|string',
            'telefono_padre' => 'nullable|string',
            'activo' => 'boolean',
        ]);
        $alumno->update($data);
        return response()->json($alumno);
    }

    public function destroy(Alumno $alumno)
    {
        $alumno->delete();
        return response()->json(['message' => 'Alumno eliminado']);
    }

    public function storeBulk(Request $request)
    {
        $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'alumnos' => 'required|array',
            'alumnos.*.nombre' => 'required|string',
        ]);

        $grupo_id = $request->grupo_id;
        $created = [];

        foreach ($request->alumnos as $alData) {
            $created[] = Alumno::create([
                'nombre' => $alData['nombre'],
                'grupo_id' => $grupo_id,
                'activo' => true
            ]);
        }

        return response()->json([
            'message' => count($created) . ' alumnos registrados correctamente',
            'alumnos' => $created
        ]);
    }
}
