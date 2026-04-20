<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Incidencia;
use App\Models\Alumno;
use App\Services\GeminiService;
use Illuminate\Http\Request;

class IncidenciaController extends Controller
{
    private GeminiService $gemini;

    public function __construct(GeminiService $gemini)
    {
        $this->gemini = $gemini;
    }

    public function index(Request $request)
    {
        $query = Incidencia::with(['alumno.grupo'])->orderByDesc('fecha');

        if ($request->has('alumno_id')) {
            $query->where('alumno_id', $request->alumno_id);
        }
        if ($request->has('tipo')) {
            $query->where('tipo', $request->tipo);
        }
        if ($request->has('gravedad')) {
            $query->where('gravedad', $request->gravedad);
        }
        if ($request->has('grupo_id')) {
            $query->whereHas('alumno', fn($q) => $q->where('grupo_id', $request->grupo_id));
        }

        return response()->json($query->paginate(20));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'alumno_id'     => 'required|exists:alumnos,id',
            'tipo'          => 'required|in:conducta,retardo,tarea,otro',
            'gravedad'      => 'required|in:leve,media,grave',
            'motivo'        => 'required|string|min:5',
            'descripcion_ia'=> 'nullable|string',
            'fecha'         => 'required|date',
        ]);

        $incidencia = Incidencia::create($data);
        return response()->json($incidencia->load('alumno.grupo'), 201);
    }

    public function show(Incidencia $incidencia)
    {
        return response()->json($incidencia->load('alumno.grupo'));
    }

    public function update(Request $request, Incidencia $incidencia)
    {
        $data = $request->validate([
            'tipo'          => 'sometimes|in:conducta,retardo,tarea,otro',
            'gravedad'      => 'sometimes|in:leve,media,grave',
            'motivo'        => 'sometimes|string|min:5',
            'descripcion_ia'=> 'nullable|string',
            'fecha'         => 'sometimes|date',
        ]);
        $incidencia->update($data);
        return response()->json($incidencia->load('alumno.grupo'));
    }

    public function destroy(Incidencia $incidencia)
    {
        $incidencia->delete();
        return response()->json(['message' => 'Incidencia eliminada.']);
    }

    /**
     * Genera texto con Gemini y lo devuelve (NO guarda aún)
     */
    public function generarTextoIA(Request $request)
    {
        $data = $request->validate([
            'alumno_id' => 'required|exists:alumnos,id',
            'tipo'      => 'required|in:conducta,retardo,tarea,otro',
            'gravedad'  => 'required|in:leve,media,grave',
            'motivo'    => 'required|string|min:5',
        ]);

        $alumno = Alumno::findOrFail($data['alumno_id']);
        $texto  = $this->gemini->generarTextoIncidencia(
            $alumno->nombre_completo,
            $data['tipo'],
            $data['motivo'],
            $data['gravedad']
        );

        return response()->json(['texto' => $texto]);
    }

    /**
     * Registra que el mensaje de WhatsApp fue enviado
     */
    public function marcarEnviado(Incidencia $incidencia)
    {
        if ($incidencia->enviado_whatsapp) {
            return response()->json(['message' => 'Ya fue enviado anteriormente.', 'fecha' => $incidencia->fecha_envio_whatsapp]);
        }

        $incidencia->update([
            'enviado_whatsapp'     => true,
            'fecha_envio_whatsapp' => now(),
        ]);

        return response()->json(['message' => 'Marcado como enviado por WhatsApp.', 'fecha' => $incidencia->fecha_envio_whatsapp]);
    }

    /**
     * Genera URL de WhatsApp
     */
    public function whatsappUrl(Incidencia $incidencia)
    {
        $alumno   = $incidencia->alumno;
        $telefono = preg_replace('/[^0-9]/', '', $alumno->telefono_padre ?? '');
        $mensaje  = $incidencia->descripcion_ia ?? $incidencia->motivo;
        $url      = "https://wa.me/{$telefono}?text=" . urlencode($mensaje);

        return response()->json(['url' => $url, 'telefono' => $telefono]);
    }
}
