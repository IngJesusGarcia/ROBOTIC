<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alumno;
use Illuminate\Http\Request;

class AlumnoController extends Controller
{
    public function index(Request $request)
    {
        $query = Alumno::with('grupo')->where('activo', true);

        if ($request->has('grupo_id')) {
            $query->where('grupo_id', $request->grupo_id);
        }

        if ($request->has('buscar')) {
            $buscar = $request->buscar;
            $query->where(function ($q) use ($buscar) {
                $q->where('nombre', 'like', "%{$buscar}%")
                  ->orWhere('apellido', 'like', "%{$buscar}%");
            });
        }

        return response()->json($query->orderBy('apellido')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nombre'         => 'required|string|max:100',
            'apellido'       => 'required|string|max:100',
            'grupo_id'       => 'required|exists:grupos,id',
            'nombre_padre'   => 'nullable|string|max:150',
            'telefono_padre' => 'nullable|string|max:20',
        ]);

        $alumno = Alumno::create($data);
        return response()->json($alumno->load('grupo'), 201);
    }

    public function bulkStore(Request $request)
    {
        $request->validate([
            'grupo_id' => 'required|exists:grupos,id',
            'alumnos' => 'required|array|min:1',
            'alumnos.*.nombre' => 'required|string|max:100',
            'alumnos.*.apellido' => 'required|string|max:100',
        ]);

        $grupo_id = $request->grupo_id;
        $nuevos = [];

        foreach ($request->alumnos as $alumnoData) {
            $nuevos[] = [
                'nombre' => $alumnoData['nombre'],
                'apellido' => $alumnoData['apellido'],
                'grupo_id' => $grupo_id,
                'activo' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        Alumno::insert($nuevos);

        return response()->json(['message' => count($nuevos) . ' alumnos importados correctamente.']);
    }

    public function show(Alumno $alumno)
    {
        return response()->json(
            $alumno->load(['grupo', 'calificaciones.evaluacion', 'asistencias', 'incidencias'])
                   ->append(['promedio', 'porcentaje_asistencia'])
        );
    }

    public function update(Request $request, Alumno $alumno)
    {
        $data = $request->validate([
            'nombre'         => 'sometimes|string|max:100',
            'apellido'       => 'sometimes|string|max:100',
            'grupo_id'       => 'sometimes|exists:grupos,id',
            'nombre_padre'   => 'nullable|string|max:150',
            'telefono_padre' => 'nullable|string|max:20',
        ]);

        $alumno->update($data);
        return response()->json($alumno->load('grupo'));
    }

    public function destroy(Alumno $alumno)
    {
        // Soft delete lógico
        $alumno->update(['activo' => false]);
        return response()->json(['message' => 'Alumno desactivado correctamente.']);
    }
}
