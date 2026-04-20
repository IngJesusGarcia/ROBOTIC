<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Proyecto;
use App\Models\Rubrica;
use App\Models\CalificacionProyecto;
use App\Models\Alumno;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProyectoController extends Controller
{
    public function index(Request $request)
    {
        $query = Proyecto::with(['grupo', 'rubricas']);
        if ($request->has('grupo_id')) {
            $query->where('grupo_id', $request->grupo_id);
        }
        return response()->json($query->where('activo', true)->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'grupo_id'      => 'required|exists:grupos,id',
            'nombre'        => 'required|string|max:150',
            'descripcion'   => 'nullable|string',
            'fecha_entrega' => 'nullable|date',
        ]);

        $proyecto = Proyecto::create($data);
        return response()->json($proyecto->load('grupo'), 201);
    }

    public function show(Proyecto $proyecto)
    {
        return response()->json($proyecto->load(['grupo', 'rubricas']));
    }

    public function update(Request $request, Proyecto $proyecto)
    {
        $data = $request->validate([
            'nombre'        => 'sometimes|string|max:150',
            'descripcion'   => 'nullable|string',
            'fecha_entrega' => 'nullable|date',
            'activo'        => 'sometimes|boolean',
        ]);
        $proyecto->update($data);
        return response()->json($proyecto->load(['grupo', 'rubricas']));
    }

    public function destroy(Proyecto $proyecto)
    {
        $proyecto->update(['activo' => false]);
        return response()->json(['message' => 'Proyecto archivado.']);
    }

    // === RÚBRICAS ===

    public function storeRubrica(Request $request, Proyecto $proyecto)
    {
        $data = $request->validate([
            'criterio'       => 'required|string|max:150',
            'nivel'          => 'required|string|max:100',
            'descripcion'    => 'nullable|string',
            'puntos_maximos' => 'required|integer|min:1',
        ]);

        $rubrica = $proyecto->rubricas()->create($data);
        return response()->json($rubrica, 201);
    }

    public function updateRubrica(Request $request, Rubrica $rubrica)
    {
        $data = $request->validate([
            'criterio'       => 'sometimes|string|max:150',
            'nivel'          => 'sometimes|string|max:100',
            'descripcion'    => 'nullable|string',
            'puntos_maximos' => 'sometimes|integer|min:1',
        ]);
        $rubrica->update($data);
        return response()->json($rubrica);
    }

    public function destroyRubrica(Rubrica $rubrica)
    {
        $rubrica->delete();
        return response()->json(['message' => 'Rúbrica eliminada.']);
    }

    // === CALIFICACIONES DE PROYECTO ===

    public function calificacionesPorProyecto(Proyecto $proyecto, Request $request)
    {
        $alumnos = Alumno::where('grupo_id', $proyecto->grupo_id)
            ->where('activo', true)
            ->with(['calificacionesProyecto' => fn($q) => $q->whereIn('rubrica_id', $proyecto->rubricas->pluck('id'))])
            ->get()
            ->map(function ($alumno) use ($proyecto) {
                $calPorRubrica = $alumno->calificacionesProyecto->keyBy('rubrica_id');
                $totalObtenido = $alumno->calificacionesProyecto->sum('puntos_obtenidos');
                $totalMaximo   = $proyecto->rubricas->sum('puntos_maximos');
                return [
                    'alumno_id'      => $alumno->id,
                    'nombre'         => $alumno->nombre_completo,
                    'cal_por_rubrica'=> $calPorRubrica,
                    'total_obtenido' => $totalObtenido,
                    'total_maximo'   => $totalMaximo,
                    'calificacion'   => $totalMaximo > 0 ? round(($totalObtenido / $totalMaximo) * 10, 2) : 0,
                ];
            });

        return response()->json([
            'proyecto' => $proyecto->load('rubricas'),
            'alumnos'  => $alumnos,
        ]);
    }

    public function guardarCalificacionRubrica(Request $request)
    {
        $data = $request->validate([
            'alumno_id'        => 'required|exists:alumnos,id',
            'rubrica_id'       => 'required|exists:rubricas,id',
            'puntos_obtenidos' => 'required|integer|min:0',
        ]);

        $rubrica = Rubrica::findOrFail($data['rubrica_id']);
        if ($data['puntos_obtenidos'] > $rubrica->puntos_maximos) {
            return response()->json(['error' => 'Puntos superan el máximo permitido.'], 422);
        }

        $cal = CalificacionProyecto::updateOrCreate(
            ['alumno_id' => $data['alumno_id'], 'rubrica_id' => $data['rubrica_id']],
            ['puntos_obtenidos' => $data['puntos_obtenidos']]
        );

        return response()->json($cal);
    }
}
