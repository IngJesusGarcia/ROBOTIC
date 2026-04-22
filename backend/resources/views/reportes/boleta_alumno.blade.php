<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; font-size: 12px; color: #333; margin: 30px; }
        .header { text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { color: #1e3a8a; font-size: 24px; margin: 0; }
        .student-info { margin-bottom: 30px; width: 100%; }
        .student-info td { padding: 5px; }
        table.grades { width: 100%; border-collapse: collapse; margin-top: 10px; }
        table.grades th { background: #f3f4f6; color: #1f2937; padding: 10px; text-align: left; border: 1px solid #d1d5db; }
        table.grades td { padding: 10px; border: 1px solid #d1d5db; }
        .final-score { margin-top: 30px; background: #eff6ff; padding: 20px; border-radius: 10px; border: 1px solid #bfdbfe; text-align: center; }
        .final-score h2 { margin: 0; color: #1d4ed8; font-size: 32px; }
        .ia-box { margin-top: 20px; padding: 15px; background: #f9fafb; border-radius: 8px; font-style: italic; color: #4b5563; border-left: 4px solid #10b981; }
        .footer { margin-top: 50px; border-top: 1px solid #eee; padding-top: 20px; }
        .signatures { margin-top: 80px; width: 100%; }
        .signature-line { border-top: 1px solid #333; width: 200px; margin: 0 auto; padding-top: 5px; text-align: center; font-size: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Boleta de Calificaciones</h1>
        <p>Sistema Escolar de Robótica e Informática</p>
    </div>

    <table class="student-info">
        <tr>
            <td><strong>Alumno:</strong> {{ $alumno->nombre }}</td>
            <td><strong>Grupo:</strong> {{ $grupo->nombre }}</td>
        </tr>
        <tr>
            <td><strong>Materia:</strong> {{ $grupo->materia }}</td>
            <td><strong>Periodo:</strong> {{ $periodo->nombre }}</td>
        </tr>
    </table>

    <table class="grades">
        <thead>
            <tr>
                <th>Criterio / Evaluación</th>
                <th style="text-align: center; width: 100px;">Calificación</th>
            </tr>
        </thead>
        <tbody>
            @foreach($desglose as $item)
            <tr>
                <td>{{ $item['nombre'] }}</td>
                <td style="text-align: center; font-weight: bold;">{{ $item['valor'] }}</td>
            </tr>
            @endforeach
            @if(count($desglose) == 0)
            <tr>
                <td colspan="2" style="text-align: center; color: #999;">No hay calificaciones registradas para este periodo.</td>
            </tr>
            @endif
        </tbody>
    </table>

    <div class="final-score">
        <p style="margin: 0; color: #6b7280; font-weight: bold; text-transform: uppercase;">Promedio Final</p>
        <h2>{{ $promedio }}</h2>
    </div>

    @if($resultado && $resultado->explicacion)
    <div class="ia-box">
        <strong>Retroalimentación IA:</strong><br>
        {{ $resultado->explicacion }}
    </div>
    @endif

    <table class="signatures">
        <tr>
            <td style="text-align: center;">
                <div class="signature-line">Firma del Docente</div>
            </td>
            <td style="text-align: center;">
                <div class="signature-line">Firma del Padre de Familia</div>
            </td>
        </tr>
    </table>

    <div class="footer" style="text-align: center; font-size: 10px; color: #9ca3af;">
        Generado el {{ date('d/m/Y H:i') }}
    </div>
</body>
</html>
