<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; font-size: 11px; color: #333; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #6c63ff; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { color: #4338ca; font-size: 20px; margin: 0; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #6c63ff; color: white; padding: 8px; text-align: left; }
        td { padding: 8px; border-bottom: 1px solid #e5e7eb; }
        tr:nth-child(even) { background: #f9fafb; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Reporte Grupal de Calificaciones</h1>
        <p>Grupo: {{ $grupo->nombre }} | Materia: {{ $grupo->materia }} | Periodo: {{ $periodo->nombre }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 250px;">Alumno</th>
                <th style="text-align: center;">Promedio</th>
                <th>Retroalimentación IA</th>
            </tr>
        </thead>
        <tbody>
            @foreach($reporte as $al)
            <tr>
                <td>{{ $al['nombre'] }}</td>
                <td style="text-align: center; font-weight: bold;">{{ $al['promedio'] }}</td>
                <td style="font-size: 10px; color: #4b5563;">{{ $al['explicacion'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Generado el {{ date('d/m/Y H:i') }} — Sistema Escolar
    </div>
</body>
</html>
