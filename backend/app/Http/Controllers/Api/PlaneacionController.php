<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Planeacion;
use App\Models\Grupo;
use App\Services\GeminiService;
use Illuminate\Http\Request;

class PlaneacionController extends Controller
{
    public function index(Request $request)
    {
        $query = Planeacion::with('grupo');
        if ($request->has('grupo_id')) {
            $query->where('grupo_id', $request->grupo_id);
        }
        return response()->json($query->orderBy('created_at', 'desc')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'materia' => 'required|string',
            'grado' => 'required|string',
            'tema' => 'required|string',
            'inicio' => 'nullable|string',
            'desarrollo' => 'nullable|string',
            'cierre' => 'nullable|string',
            'estatus' => 'required|in:borrador,final',
            'fecha' => 'nullable|date',
        ]);

        $planeacion = Planeacion::create($data);
        return response()->json($planeacion, 201);
    }

    public function update(Request $request, Planeacion $planeacion)
    {
        $data = $request->validate([
            'inicio' => 'nullable|string',
            'desarrollo' => 'nullable|string',
            'cierre' => 'nullable|string',
            'estatus' => 'required|in:borrador,final',
            'fecha' => 'nullable|date',
        ]);

        $planeacion->update($data);
        return response()->json($planeacion);
    }

    public function destroy(Planeacion $planeacion)
    {
        $planeacion->delete();
        return response()->json(null, 204);
    }

    public function generarPlaneacion(Request $request, GeminiService $gemini)
    {
        $request->validate([
            'materia' => 'required|string',
            'grado' => 'required|string',
            'tema' => 'required|string',
        ]);

        $resultado = $gemini->generarPlaneacion($request->materia, $request->grado, $request->tema);

        return response()->json($resultado);
    }
}
