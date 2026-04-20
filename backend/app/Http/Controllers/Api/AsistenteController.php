<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GeminiService;
use Illuminate\Http\Request;

class AsistenteController extends Controller
{
    public function chat(Request $request, GeminiService $gemini)
    {
        $request->validate([
            'mensaje' => 'required|string',
            'historial' => 'array',
        ]);

        $respuesta = $gemini->chatNEM($request->mensaje, $request->historial ?? []);
        
        return response()->json(['respuesta' => $respuesta]);
    }
}
