<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Calificacion;
use App\Models\Alumno;
use App\Models\FormaEvaluar;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CalificacionController extends Controller
{
    /**
     * Store bulk grades.
     */
    public function storeBulk(Request $request)
    {
        $request->validate([
            'forma_evaluar_id' => 'required|exists:formas_evaluar,id',
            'periodo_id' => 'required|exists:periodos,id',
            'evaluacion_periodo_id' => 'nullable|exists:evaluaciones_periodo,id',
            'calificaciones' => 'required|array',
            'calificaciones.*.alumno_id' => 'required|exists:alumnos,id',
            'calificaciones.*.valor' => 'required|numeric|min:0|max:10',
        ]);

        $formaEvaluar = FormaEvaluar::findOrFail($request->forma_evaluar_id);

        DB::transaction(function () use ($request, $formaEvaluar) {
            foreach ($request->calificaciones as $data) {
                Calificacion::updateOrCreate(
                    [
                        'alumno_id' => $data['alumno_id'],
                        'forma_evaluar_id' => $request->forma_evaluar_id,
                        'periodo_id' => $request->periodo_id,
                        'evaluacion_periodo_id' => $request->evaluacion_periodo_id,
                    ],
                    ['valor' => $data['valor']]
                );
            }
        });

        return response()->json(['message' => 'Calificaciones guardadas correctamente.']);
    }

    /**
     * Get grades by context.
     */
    public function getByContext(Request $request)
    {
        $request->validate([
            'periodo_id' => 'required|exists:periodos,id',
            'forma_evaluar_id' => 'required|exists:formas_evaluar,id',
            'evaluacion_periodo_id' => 'nullable|exists:evaluaciones_periodo,id',
        ]);

        $calificaciones = Calificacion::where('periodo_id', $request->periodo_id)
            ->where('forma_evaluar_id', $request->forma_evaluar_id)
            ->where('evaluacion_periodo_id', $request->evaluacion_periodo_id)
            ->get();

        return response()->json($calificaciones);
    }
}
