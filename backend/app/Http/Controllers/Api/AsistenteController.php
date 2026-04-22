<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GeminiService;
use Illuminate\Http\Request;

class AsistenteController extends Controller
{
    protected $gemini;

    public function __construct(GeminiService $gemini)
    {
        $this->gemini = $gemini;
    }

    public function chat(Request $request)
    {
        $request->validate([
            'mensaje' => 'required|string',
            'historial' => 'array'
        ]);

        $respuesta = $this->gemini->chatNEM(
            $request->mensaje,
            $request->historial ?? []
        );

        return response()->json(['respuesta' => $respuesta]);
    }
}
