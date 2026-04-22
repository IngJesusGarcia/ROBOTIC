<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asistencia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AsistenciaController extends Controller
{
    /**
     * Store bulk attendance.
     */
    public function storeBulk(Request $request)
    {
        $request->validate([
            'fecha' => 'required|date',
            'asistencias' => 'required|array',
            'asistencias.*.alumno_id' => 'required|exists:alumnos,id',
            'asistencias.*.estado' => 'required|in:presente,ausente,retardo,justificado',
        ]);

        DB::transaction(function () use ($request) {
            foreach ($request->asistencias as $data) {
                Asistencia::updateOrCreate(
                    [
                        'alumno_id' => $data['alumno_id'],
                        'fecha' => $request->fecha,
                    ],
                    ['estado' => $data['estado']]
                );
            }
        });

        return response()->json(['message' => 'Asistencia guardada correctamente.']);
    }

    /**
     * Get attendance by date and group.
     */
    public function getByDate(Request $request)
    {
        $request->validate([
            'fecha' => 'required|date',
            'grupo_id' => 'required|exists:grupos,id',
        ]);

        $asistencias = Asistencia::where('fecha', $request->fecha)
            ->whereHas('alumno', function ($q) use ($request) {
                $q->where('grupo_id', $request->grupo_id);
            })
            ->get();

        return response()->json($asistencias);
    }
}
