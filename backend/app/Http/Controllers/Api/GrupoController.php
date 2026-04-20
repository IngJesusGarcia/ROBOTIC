<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Grupo;
use Illuminate\Http\Request;

class GrupoController extends Controller
{
    public function index()
    {
        return response()->json(
            Grupo::where('activo', true)->withCount('alumnos')->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre'        => 'required|string|max:100',
            'materia'       => 'required|string|max:100',
            'nivel'         => 'required|in:secundaria,preparatoria',
            'grado'         => 'nullable|string|max:20',
            'ciclo_escolar' => 'required|string|max:20',
        ]);

        $grupo = Grupo::create($data);
        return response()->json($grupo, 201);
    }

    public function show(Grupo $grupo)
    {
        return response()->json(
            $grupo->load(['alumnos' => fn($q) => $q->where('activo', true), 'evaluaciones'])
        );
    }

    public function update(Request $request, Grupo $grupo)
    {
        $data = $request->validate([
            'nombre'        => 'sometimes|string|max:100',
            'materia'       => 'sometimes|string|max:100',
            'nivel'         => 'sometimes|in:secundaria,preparatoria',
            'grado'         => 'nullable|string|max:20',
            'ciclo_escolar' => 'sometimes|string|max:20',
            'activo'        => 'sometimes|boolean',
        ]);

        $grupo->update($data);
        return response()->json($grupo);
    }

    public function destroy(Grupo $grupo)
    {
        $grupo->update(['activo' => false]);
        return response()->json(['message' => 'Grupo desactivado correctamente.']);
    }
}
