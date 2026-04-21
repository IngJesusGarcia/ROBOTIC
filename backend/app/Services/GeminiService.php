<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeminiService
{
    private string $apiKey;
    private string $apiUrl;

    public function __construct()
    {
        $this->apiKey = config('services.gemini.api_key');
        $this->apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
    }

    /**
     * Helper para llamar a la API de Gemini con reintentos automáticos (ideal para caídas temporales como HTTP 503)
     */
    private function makeApiCall(array $payload, int $maxRetries = 3)
    {
        $attempt = 0;

        while ($attempt < $maxRetries) {
            try {
                $response = Http::timeout(60)
                    ->withHeaders(['Content-Type' => 'application/json'])
                    ->post("{$this->apiUrl}?key={$this->apiKey}", $payload);

                if ($response->successful()) {
                    return $response;
                }

                // Si es error 500+ (ej. 503 Service Unavailable), reintentamos
                if ($response->serverError()) {
                    $attempt++;
                    if ($attempt < $maxRetries) {
                        sleep(2); // Esperar 2 segundos antes del reintento
                        continue;
                    }
                }

                // Errores 4xx u otros que no se deben reintentar, regresamos la respuesta para que se loguee
                return $response;

            } catch (\Exception $e) {
                // Errores de conexión (timeout, DNS)
                $attempt++;
                if ($attempt >= $maxRetries) {
                    throw $e;
                }
                sleep(2);
            }
        }

        throw new \Exception('Se alcanzaron todos los reintentos hacia la API.');
    }

    /**
     * Genera texto formal de incidencia escolar usando Gemini
     */
    public function generarTextoIncidencia(string $nombreAlumno, string $tipo, string $motivo, string $gravedad): string
    {
        $tipoTexto = match($tipo) {
            'conducta' => 'problema de conducta',
            'retardo'  => 'llegada tarde a clases',
            'tarea'    => 'incumplimiento de tarea',
            'otro'     => 'situación escolar',
            default    => $tipo,
        };

        $gravedadTexto = match($gravedad) {
            'leve'   => 'leve',
            'media'  => 'moderada gravedad',
            'grave'  => 'grave',
            default  => $gravedad,
        };

        // Fecha real en español
        $fechaHoy = now()->locale('es_MX')->isoFormat('D [de] MMMM [de] YYYY');

        $prompt = "Redacta un mensaje formal de comunicado escolar en español, listo para enviar por WhatsApp a los padres de familia.

DATOS DEL ALUMNO Y SITUACIÓN:
- Alumno: {$nombreAlumno}
- Tipo de incidencia: {$tipoTexto} (gravedad: {$gravedadTexto})
- Motivo: {$motivo}
- Fecha de hoy: {$fechaHoy}
- Institución/Materia: Asignatura de Robótica

INSTRUCCIONES ESTRICTAS:
- Empieza directamente con: Estimados padres de familia de {$nombreAlumno}:
- Habla siempre en primera persona del singular (usa 'Le escribo', 'Quiero informarles', en lugar de 'Les escribimos').
- Usa la fecha exacta proporcionada: {$fechaHoy}  
- NO uses placeholders como [Ciudad], [Fecha], [Nombre] ni corchetes de ningún tipo
- Escribe el nombre del alumno completo tal como se proporcionó
- Máximo 3 párrafos cortos, sin listas ni viñetas
- Lenguaje formal, respetuoso e informativo, nunca amenazante
- Termina con: Atentamente, El Docente de Robótica";

        try {
            $response = $this->makeApiCall([
                'contents' => [
                    [
                        'role'  => 'user',
                        'parts' => [
                            ['text' => $prompt]
                        ]
                    ]
                ],
                'generationConfig' => [
                    'temperature'     => 0.7,
                    'maxOutputTokens' => 1024,
                ],
            ]);

            if ($response->successful()) {
                $data = $response->json();
                return $data['candidates'][0]['content']['parts'][0]['text'] ?? 'No se pudo generar el texto.';
            }

            Log::error('Gemini API error', [
                'status'   => $response->status(),
                'response' => $response->body(),
            ]);
            return 'Error al conectar con el servicio de IA (HTTP ' . $response->status() . '). Por favor, escribe el mensaje manualmente.';


        } catch (\Exception $e) {
            Log::error('Gemini Service Exception', ['message' => $e->getMessage()]);
            return 'Error al generar el texto. Por favor, escribe el mensaje manualmente.';
        }
    }

    /**
     * Genera respuesta conversacional con enfoque de Nueva Escuela Mexicana
     */
    public function chatNEM(string $mensaje, array $historial = []): string
    {
        $promptContexto = "Actúa como un docente experto y pedagogo de la Nueva Escuela Mexicana (NEM) en México.
Contexto: Eres asesor para materias de Robótica e Informática en Secundaria y Preparatoria.
Tu objetivo es dar ideas de actividades, proyectos comunitarios (ABP), estrategias de evaluación formativa y rúbricas.
Responde de forma clara, directa, aplicable en clase y constructiva. No uses lenguaje innecesariamente complejo.";

        // Construir el historial formateado para la API
        $contents = [];
        // Insertamos el contexto del sistema como primer mensaje del usuario y forzamos un "ok" del modelo
        $contents[] = ['role' => 'user', 'parts' => [['text' => $promptContexto]]];
        $contents[] = ['role' => 'model', 'parts' => [['text' => 'Entendido. Estoy listo para ayudarte con estrategias y actividades bajo el enfoque de la Nueva Escuela Mexicana.']]];

        // Agregar historial
        foreach ($historial as $msg) {
            $contents[] = [
                'role' => $msg['role'] === 'user' ? 'user' : 'model',
                'parts' => [['text' => $msg['text']]]
            ];
        }

        // Agregar mensaje actual
        $contents[] = ['role' => 'user', 'parts' => [['text' => $mensaje]]];

        try {
            $response = $this->makeApiCall([
                'contents' => $contents,
                'generationConfig' => [
                    'temperature'     => 0.7,
                    'maxOutputTokens' => 4096,
                ],
            ]);

            if ($response->successful()) {
                $data = $response->json();
                return $data['candidates'][0]['content']['parts'][0]['text'] ?? 'No se pudo generar una respuesta.';
            }

            Log::error('Gemini API error (chatNEM)', [
                'status'   => $response->status(),
                'response' => $response->body(),
            ]);
            return 'Disculpa, ocurrió un error al conectar con el IA. Intenta nuevamente.';

        } catch (\Exception $e) {
            Log::error('Gemini Service Exception (chatNEM)', ['message' => $e->getMessage()]);
            return 'Ocurrió un problema de red. Intenta nuevamente.';
        }
    }

    /**
     * Genera planeación con inicio, desarrollo y cierre usando NEM.
     */
    public function generarPlaneacion(string $materia, string $grado, string $tema): array
    {
        $prompt = "Crea una planeación de clase bajo el modelo de la Nueva Escuela Mexicana (NEM).
Materia: {$materia}
Grado: {$grado}
Tema: {$tema}

Instrucciones: Devuelve la respuesta ESTRICTAMENTE en formato JSON plano con tres claves principales: 'inicio', 'desarrollo', 'cierre'. 
No agregues markdown de bloques de código (```json), solo el raw JSON. Las respuestas deben contener estrategias prácticas.";

        try {
            $response = $this->makeApiCall([
                'contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
                'generationConfig' => [
                    'temperature'     => 0.7,
                    'maxOutputTokens' => 4096,
                    'responseMimeType' => 'application/json',
                ],
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $texto = $data['candidates'][0]['content']['parts'][0]['text'] ?? '{}';
                
                // Limpiar posibles bloques markdown si Gemini los ignora
                $texto = str_replace(['```json', '```'], '', $texto);
                $decoded = json_decode(trim($texto), true);

                if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                    return [
                        'inicio' => $decoded['inicio'] ?? 'No se generó inicio',
                        'desarrollo' => $decoded['desarrollo'] ?? 'No se generó desarrollo',
                        'cierre' => $decoded['cierre'] ?? 'No se generó cierre',
                    ];
                }
                return ['inicio' => '', 'desarrollo' => 'Error parseando JSON: ' . $texto, 'cierre' => ''];
            }

            return ['inicio' => '', 'desarrollo' => 'Error de API', 'cierre' => ''];

        } catch (\Exception $e) {
            Log::error('Gemini Service Exception (generarPlaneacion)', ['message' => $e->getMessage()]);
            return ['inicio' => '', 'desarrollo' => 'Excepción en API', 'cierre' => ''];
        }
    }

    /**
     * Genera justificación clara de calificación para padres de familia
     */
    public function generarExplicacion(string $alumnoNombre, string $nivel, array $calificaciones, float $promedio): string
    {
        $detalleCalificaciones = "";
        if ($nivel === 'secundaria') {
            $detalleCalificaciones = "Parcial 1: " . ($calificaciones['p1'] ?? 'NA') . " | Parcial 2: " . ($calificaciones['p2'] ?? 'NA');
        } else {
            $detalleCalificaciones = "Calificación Directa: " . ($calificaciones['final'] ?? 'NA');
        }

        $prompt = "Crea una explicación pedagógica sobre la calificación de un alumno, dirigida a sus padres de familia.
Alumno: {$alumnoNombre}
Nivel: {$nivel}
Detalle de Calificaciones: {$detalleCalificaciones}
Promedio Final del Periodo: {$promedio}

Instrucciones:
- Empieza con: 'Estimados padres de familia, les comparto el rendimiento de {$alumnoNombre} en el periodo actual.'
- Habla en primera persona del singular ('Quiero informarles', 'He notado').
- Añade una sección de 'Fortalezas'.
- Añade una sección de 'Áreas de mejora' constructivas (sin usar tonos negativos fuertes).
- NO uses placeholders ni corchetes.
- Usa lenguaje amable y empático.
- Firma con 'Atentamente, Prof. Jesús García González'";

        try {
            $response = $this->makeApiCall([
                'contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
                'generationConfig' => [
                    'temperature'     => 0.7,
                    'maxOutputTokens' => 1024,
                ],
            ]);

            if ($response->successful()) {
                $data = $response->json();
                return $data['candidates'][0]['content']['parts'][0]['text'] ?? 'No se pudo generar la explicación.';
            }

            Log::error('Gemini API error (generarExplicacion)', [
                'status'   => $response->status(),
                'response' => $response->body(),
            ]);
            return '';

        } catch (\Exception $e) {
            Log::error('Gemini Service Exception (generarExplicacion)', ['message' => $e->getMessage()]);
            return '';
        }
    }

    /**
     * Sugiere criterios de evaluación (Formas de evaluar) con porcentajes
     */
    public function sugerirFormasEvaluar(string $materia, string $grado): array
    {
        $prompt = "Actúa como un pedagogo experto. Sugiere una distribución de criterios de evaluación académicos para la materia de {$materia} ({$grado}). 
        
Instrucciones: Devuelve la respuesta ESTRICTAMENTE en formato JSON plano, que sea un arreglo de objetos. Cada objeto debe tener:
- 'tipo': debe ser uno de estos valores exactos: 'examen', 'rubrica', 'lista_cotejo', 'proyecto', 'autoevaluacion', 'observacion'.
- 'nombre': un nombre corto y descriptivo (ej. 'Examen Teórico', 'Proyecto Final Integrador', 'Tareas en Libreta').
- 'porcentaje': un entero. LA SUMA DE TODOS LOS PORCENTAJES DEBE SER EXACTAMENTE 100.

No agregues markdown de bloques de código, solo el raw JSON. Usa de 3 a 5 criterios equilibrados.";

        try {
            $response = $this->makeApiCall([
                'contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
                'generationConfig' => [
                    'temperature'     => 0.7,
                    'maxOutputTokens' => 1024,
                    'responseMimeType' => 'application/json',
                ],
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $texto = $data['candidates'][0]['content']['parts'][0]['text'] ?? '[]';
                $texto = str_replace(['```json', '```'], '', $texto);
                
                $decoded = json_decode(trim($texto), true);
                if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                    return $decoded;
                }
            }

            return [];
        } catch (\Exception $e) {
            Log::error('Gemini Service Exception (sugerirFormasEvaluar)', ['message' => $e->getMessage()]);
            return [];
        }
    }
}
