<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Grupo;
use Illuminate\Http\Request;

class GrupoController extends Controller
{
    public function index() { return response()->json(Grupo::all()); }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre' => 'required|string',
            'materia' => 'required|string',
            'nivel' => 'required|in:secundaria,preparatoria',
            'ciclo_escolar' => 'required|string',
        ]);
        return response()->json(Grupo::create($data));
    }

    public function show(Grupo $grupo) { return response()->json($grupo); }

    public function update(Request $request, Grupo $grupo)
    {
        $data = $request->validate([
            'nombre' => 'string',
            'materia' => 'string',
            'nivel' => 'in:secundaria,preparatoria',
            'ciclo_escolar' => 'string',
        ]);
        $grupo->update($data);
        return response()->json($grupo);
    }

    public function destroy(Grupo $grupo)
    {
        $grupo->delete();
        return response()->json(['message' => 'Grupo eliminado']);
    }
}
