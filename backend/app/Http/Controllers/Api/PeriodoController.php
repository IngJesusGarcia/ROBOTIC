<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Periodo;
use App\Models\EvaluacionPeriodo;
use App\Models\Grupo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PeriodoController extends Controller
{
    public function index(Request $request)
    {
        $query = Periodo::query();
        if ($request->has('grupo_id')) {
            $query->where('grupo_id', $request->grupo_id);
        }
        return response()->json($query->with('evaluacionesPeriodo')->orderBy('orden')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'nombre' => 'required|string',
            'fecha_inicio' => 'required|date',
            'fecha_fin' => 'required|date|after:fecha_inicio',
        ]);

        return DB::transaction(function () use ($request) {
            $grupo = Grupo::findOrFail($request->grupo_id);
            
            // Determinar tipo automáticamente
            $tipo = $grupo->nivel === 'secundaria' ? 'trimestre' : 'bimestre';

            // Desactivar periodos anteriores del mismo grupo
            Periodo::where('grupo_id', $grupo->id)->update(['activo' => false]);

            // Determinar orden
            $ultimoOrden = Periodo::where('grupo_id', $grupo->id)->max('orden') ?? 0;

            $periodo = Periodo::create([
                'grupo_id' => $grupo->id,
                'nombre' => $request->nombre,
                'tipo' => $tipo,
                'fecha_inicio' => $request->fecha_inicio,
                'fecha_fin' => $request->fecha_fin,
                'orden' => $ultimoOrden + 1,
                'activo' => true
            ]);

            // Crear parciales automáticos para secundaria
            if ($tipo === 'trimestre') {
                EvaluacionPeriodo::create(['periodo_id' => $periodo->id, 'nombre' => 'Parcial 1']);
                EvaluacionPeriodo::create(['periodo_id' => $periodo->id, 'nombre' => 'Parcial 2']);
            }

            return response()->json($periodo->load('evaluacionesPeriodo'));
        });
    }

    public function destroy(Periodo $periodo)
    {
        $periodo->delete();
        return response()->json(['message' => 'Periodo eliminado']);
    }
}
