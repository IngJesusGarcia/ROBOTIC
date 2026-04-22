<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FormaEvaluar;
use Illuminate\Http\Request;

class FormaEvaluarController extends Controller
{
    public function index(Request $request)
    {
        $query = FormaEvaluar::query();
        if ($request->has('periodo_id')) {
            $query->where('periodo_id', $request->periodo_id);
        }
        if ($request->has('evaluacion_periodo_id')) {
            $query->where('evaluacion_periodo_id', $request->evaluacion_periodo_id);
        }
        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'periodo_id' => 'required|exists:periodos,id',
            'evaluacion_periodo_id' => 'nullable|exists:evaluaciones_periodo,id',
            'tipo' => 'required|in:examen,rubrica,lista_cotejo,proyecto,autoevaluacion,observacion',
            'nombre' => 'required|string',
            'porcentaje' => 'required|numeric|min:0|max:100',
        ]);

        // Validar que la suma no exceda 100
        $sumaActual = FormaEvaluar::where('periodo_id', $request->periodo_id)
            ->where('evaluacion_periodo_id', $request->evaluacion_periodo_id)
            ->sum('porcentaje');

        if (($sumaActual + $request->porcentaje) > 100) {
            return response()->json([
                'message' => 'La suma de porcentajes no puede exceder el 100%. Actual: ' . $sumaActual
            ], 422);
        }

        return response()->json(FormaEvaluar::create($data));
    }

    public function destroy(FormaEvaluar $formaEvaluar)
    {
        $formaEvaluar->delete();
        return response()->json(['message' => 'Criterio eliminado']);
    }
}
