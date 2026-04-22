<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Incidencia;
use App\Models\Alumno;
use App\Services\GeminiService;
use Illuminate\Http\Request;

class IncidenciaController extends Controller
{
    protected $gemini;

    public function __construct(GeminiService $gemini)
    {
        $this->gemini = $gemini;
    }

    public function index(Request $request)
    {
        $query = Incidencia::with('alumno');
        if ($request->has('alumno_id')) {
            $query->where('alumno_id', $request->alumno_id);
        }
        return response()->json($query->latest()->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'alumno_id' => 'required|exists:alumnos,id',
            'tipo' => 'required|string',
            'motivo' => 'required|string',
            'gravedad' => 'required|in:leve,media,grave',
            'fecha' => 'required|date',
        ]);

        $alumno = Alumno::findOrFail($request->alumno_id);
        
        // Generar texto con IA
        $descripcionIa = $this->gemini->generarIncidencia(
            $alumno->nombre,
            $request->tipo,
            $request->motivo,
            $request->gravedad
        );

        $incidencia = Incidencia::create([
            'alumno_id' => $request->alumno_id,
            'tipo' => $request->tipo,
            'motivo' => $request->motivo,
            'descripcion_ia' => $descripcionIa,
            'gravedad' => $request->gravedad,
            'fecha' => $request->fecha,
        ]);

        return response()->json($incidencia);
    }

    public function registerWhatsappSent($id)
    {
        $incidencia = Incidencia::findOrFail($id);
        $incidencia->update([
            'enviado_whatsapp' => true,
            'fecha_envio_whatsapp' => now(),
        ]);
        return response()->json($incidencia);
    }

    public function destroy(Incidencia $incidencia)
    {
        $incidencia->delete();
        return response()->json(['message' => 'Incidencia eliminada']);
    }
}
