<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Periodo;
use Illuminate\Http\Request;

class PeriodoController extends Controller
{
    public function index(Request $request)
    {
        $query = Periodo::with('evaluacionesPeriodo');
        
        if ($request->has('grupo_id')) {
            $query->where('grupo_id', $request->grupo_id);
        }

        return response()->json($query->orderBy('fecha_inicio', 'desc')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'nombre' => 'required|string',
            'tipo' => 'required|in:trimestre,bimestre',
            'activo' => 'boolean',
            'fecha_inicio' => 'nullable|date',
            'fecha_fin' => 'nullable|date',
        ]);

        $periodo = Periodo::create($data);

        if ($periodo->tipo === 'trimestre') {
            $periodo->evaluacionesPeriodo()->createMany([
                ['nombre' => 'Parcial 1'],
                ['nombre' => 'Parcial 2']
            ]);
        }

        return response()->json($periodo->load('evaluacionesPeriodo'), 201);
    }

    public function destroy($id)
    {
        $periodo = Periodo::findOrFail($id);
        $periodo->delete();
        
        return response()->json(['message' => 'Periodo eliminado correctamente.']);
    }
}
