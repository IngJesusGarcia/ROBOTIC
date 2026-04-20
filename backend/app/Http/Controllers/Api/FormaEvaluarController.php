<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FormaEvaluar;
use Illuminate\Http\Request;

class FormaEvaluarController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'periodo_id' => 'required|exists:periodos,id'
        ]);

        $query = FormaEvaluar::where('grupo_id', $request->grupo_id)
            ->where('periodo_id', $request->periodo_id);

        if ($request->has('evaluacion_periodo_id')) {
            $query->where('evaluacion_periodo_id', $request->evaluacion_periodo_id);
        } else {
            $query->whereNull('evaluacion_periodo_id');
        }

        return response()->json($query->orderBy('id', 'asc')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'periodo_id' => 'required|exists:periodos,id',
            'evaluacion_periodo_id' => 'nullable|exists:evaluaciones_periodo,id',
            'tipo' => 'required|in:examen,rubrica,lista_cotejo,proyecto,autoevaluacion,observacion',
            'nombre' => 'required|string|max:100',
            'porcentaje' => 'required|integer|min:0|max:100'
        ]);

        $currentTotal = $this->getCurrentSuma($data);
        if (($currentTotal + $data['porcentaje']) > 100) {
            return response()->json(['message' => 'La suma de porcentajes no puede superar el 100%.'], 422);
        }

        $forma = FormaEvaluar::create($data);
        return response()->json($forma, 201);
    }

    public function update(Request $request, FormaEvaluar $forma_evaluar)
    {
        $data = $request->validate([
            'tipo' => 'required|in:examen,rubrica,lista_cotejo,proyecto,autoevaluacion,observacion',
            'nombre' => 'required|string|max:100',
            'porcentaje' => 'required|integer|min:0|max:100'
        ]);

        $currentTotal = FormaEvaluar::where('grupo_id', $forma_evaluar->grupo_id)
            ->where('periodo_id', $forma_evaluar->periodo_id)
            ->where('evaluacion_periodo_id', $forma_evaluar->evaluacion_periodo_id)
            ->where('id', '!=', $forma_evaluar->id)
            ->sum('porcentaje');

        if (($currentTotal + $data['porcentaje']) > 100) {
            return response()->json(['message' => 'La suma de porcentajes no puede superar el 100%.'], 422);
        }

        $forma_evaluar->update($data);
        return response()->json($forma_evaluar);
    }

    public function destroy(FormaEvaluar $forma_evaluar)
    {
        $forma_evaluar->delete();
        return response()->json(null, 204);
    }

    private function getCurrentSuma($data)
    {
        $query = FormaEvaluar::where('grupo_id', $data['grupo_id'])
            ->where('periodo_id', $data['periodo_id']);
            
        if (isset($data['evaluacion_periodo_id']) && $data['evaluacion_periodo_id']) {
            $query->where('evaluacion_periodo_id', $data['evaluacion_periodo_id']);
        } else {
            $query->whereNull('evaluacion_periodo_id');
        }

        return $query->sum('porcentaje');
    }

    public function sugerirIA(Request $request, \App\Services\GeminiService $gemini)
    {
        $request->validate([
            'materia' => 'required|string',
            'grado' => 'required|string'
        ]);

        $sugerencias = $gemini->sugerirFormasEvaluar($request->materia, $request->grado);
        return response()->json($sugerencias);
    }
}
