<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; font-size: 11px; color: #1a1a2e; margin: 15px; }
        .header { text-align: center; border-bottom: 3px solid #6c63ff; padding-bottom: 8px; margin-bottom: 15px; }
        .header h1 { color: #6c63ff; font-size: 18px; margin: 0; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #6c63ff; color: white; padding: 7px; text-align: center; font-size: 10px; }
        td { padding: 5px 7px; border-bottom: 1px solid #eee; text-align: center; }
        tr:nth-child(even) { background: #f9f9f9; }
        .bajo { color: #e53e3e; font-weight: bold; }
        .regular { color: #d69e2e; }
        .bien { color: #276749; }
        .footer { margin-top: 20px; text-align: center; font-size: 9px; color: #999; }
    </style>
</head>
<body>
<div class="header">
    <h1>📊 Reporte de Grupo — {{ $grupo->nombre }}</h1>
    <p>{{ $grupo->materia }} | {{ $grupo->nivel }} | Ciclo {{ $grupo->ciclo_escolar }} | Generado: {{ $fecha }}</p>
</div>

<table>
    <thead>
        <tr>
            <th>Alumno</th>
            @foreach($grupo->evaluaciones as $ev)
            <th>{{ $ev->nombre }}<br>({{ $ev->porcentaje }}%)</th>
            @endforeach
            <th>Promedio</th>
            <th>% Asistencia</th>
        </tr>
    </thead>
    <tbody>
        @foreach($alumnos as $alumno)
        <tr>
            <td style="text-align:left">{{ $alumno->nombre_completo }}</td>
            @foreach($grupo->evaluaciones as $ev)
                @php
                    $cal = $alumno->calificaciones->firstWhere('evaluacion_id', $ev->id);
                @endphp
                <td>{{ $cal ? $cal->valor : '—' }}</td>
            @endforeach
            <td class="{{ $alumno->promedio >= 8 ? 'bien' : ($alumno->promedio >= 6 ? 'regular' : 'bajo') }}">
                {{ $alumno->promedio }}
            </td>
            <td class="{{ $alumno->porcentaje_asistencia >= 85 ? 'bien' : ($alumno->porcentaje_asistencia >= 70 ? 'regular' : 'bajo') }}">
                {{ $alumno->porcentaje_asistencia }}%
            </td>
        </tr>
        @endforeach
    </tbody>
</table>

<div class="footer">
    Total alumnos: {{ $alumnos->count() }} — Promedio del grupo: {{ round($alumnos->avg('promedio'), 2) }}
    <br>Generado el {{ $fecha }} — Sistema Escolar
</div>
</body>
</html>
