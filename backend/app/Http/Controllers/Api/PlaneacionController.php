<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Planeacion;
use App\Services\GeminiService;
use Illuminate\Http\Request;

class PlaneacionController extends Controller
{
    protected $gemini;

    public function __construct(GeminiService $gemini)
    {
        $this->gemini = $gemini;
    }

    public function index(Request $request)
    {
        $query = Planeacion::query();
        if ($request->has('grupo_id')) {
            $query->where('grupo_id', $request->grupo_id);
        }
        return response()->json($query->latest()->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'materia' => 'required|string',
            'grado' => 'required|string',
            'tema' => 'required|string',
            'fecha' => 'required|date',
        ]);

        // Generar Planeación con IA
        $iaResult = $this->gemini->generarPlaneacion(
            $request->materia,
            $request->grado,
            $request->tema
        );

        $planeacion = Planeacion::create([
            'grupo_id' => $request->grupo_id,
            'materia' => $request->materia,
            'grado' => $request->grado,
            'tema' => $request->tema,
            'inicio' => $iaResult['inicio'] ?? '',
            'desarrollo' => $iaResult['desarrollo'] ?? '',
            'cierre' => $iaResult['cierre'] ?? '',
            'fecha' => $request->fecha,
            'estatus' => 'borrador'
        ]);

        return response()->json($planeacion);
    }

    public function update(Request $request, Planeacion $planeacion)
    {
        $planeacion->update($request->all());
        return response()->json($planeacion);
    }

    public function destroy(Planeacion $planeacion)
    {
        $planeacion->delete();
        return response()->json(['message' => 'Planeación eliminada']);
    }
}
