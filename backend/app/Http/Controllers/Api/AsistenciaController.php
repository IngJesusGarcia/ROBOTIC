<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asistencia;
use App\Models\Alumno;
use App\Models\Grupo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AsistenciaController extends Controller
{
    /**
     * Lista asistencias por grupo y fecha
     */
    public function index(Request $request)
    {
        $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'fecha'    => 'required|date',
        ]);

        $alumnos = Alumno::where('grupo_id', $request->grupo_id)
            ->where('activo', true)
            ->get();

        $asistencias = Asistencia::where('fecha', $request->fecha)
            ->whereIn('alumno_id', $alumnos->pluck('id'))
            ->get()
            ->keyBy('alumno_id');

        $resultado = $alumnos->map(function ($alumno) use ($asistencias, $request) {
            $asistencia = $asistencias->get($alumno->id);
            return [
                'alumno_id'    => $alumno->id,
                'nombre'       => $alumno->nombre_completo,
                'asistencia_id'=> $asistencia?->id,
                'estado'       => $asistencia?->estado ?? 'sin_registro',
                'observaciones'=> $asistencia?->observaciones,
            ];
        });

        return response()->json([
            'fecha'   => $request->fecha,
            'grupo'   => Grupo::find($request->grupo_id)?->nombre,
            'lista'   => $resultado,
        ]);
    }

    /**
     * Bulk insert/update - registra asistencia de todo el grupo
     */
    public function bulkStore(Request $request)
    {
        $request->validate([
            'fecha'                => 'required|date',
            'asistencias'          => 'required|array|min:1',
            'asistencias.*.alumno_id' => 'required|exists:alumnos,id',
            'asistencias.*.estado' => 'required|in:presente,falta,retardo',
            'asistencias.*.observaciones' => 'nullable|string',
        ]);

        $fecha = $request->fecha;
        $guardados = 0;

        DB::transaction(function () use ($request, $fecha, &$guardados) {
            foreach ($request->asistencias as $item) {
                Asistencia::updateOrCreate(
                    ['alumno_id' => $item['alumno_id'], 'fecha' => $fecha],
                    [
                        'estado'        => $item['estado'],
                        'observaciones' => $item['observaciones'] ?? null,
                    ]
                );
                $guardados++;
            }
        });

        return response()->json(['message' => "Asistencia registrada: {$guardados} alumnos.", 'total' => $guardados]);
    }

    /**
     * Porcentaje de asistencia de un alumno
     */
    public function porcentajeAlumno(Alumno $alumno)
    {
        $total    = $alumno->asistencias()->count();
        $presentes= $alumno->asistencias()->where('estado', 'presente')->count();
        $faltas   = $alumno->asistencias()->where('estado', 'falta')->count();
        $retardos = $alumno->asistencias()->where('estado', 'retardo')->count();

        return response()->json([
            'alumno'    => $alumno->nombre_completo,
            'total'     => $total,
            'presentes' => $presentes,
            'faltas'    => $faltas,
            'retardos'  => $retardos,
            'porcentaje'=> $total > 0 ? round(($presentes / $total) * 100, 1) : 100,
        ]);
    }
}
