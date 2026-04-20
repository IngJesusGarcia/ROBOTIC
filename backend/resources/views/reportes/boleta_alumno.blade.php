<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; font-size: 12px; color: #1a1a2e; margin: 20px; }
        .header { text-align: center; border-bottom: 3px solid #6c63ff; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { color: #6c63ff; font-size: 20px; margin: 0; }
        .header p { margin: 4px 0; color: #555; }
        .info-grid { display: table; width: 100%; margin-bottom: 20px; }
        .info-item { display: table-cell; padding: 8px; background: #f4f4f4; border-radius: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th { background: #6c63ff; color: white; padding: 8px; text-align: left; }
        td { padding: 6px 8px; border-bottom: 1px solid #eee; }
        tr:nth-child(even) { background: #f9f9f9; }
        .promedio-box { background: #6c63ff; color: white; padding: 15px; text-align: center; border-radius: 8px; margin-top: 20px; }
        .promedio-box h2 { margin: 0; font-size: 28px; }
        .alert { background: #ffe0e0; padding: 10px; border-left: 4px solid #e53e3e; margin-top: 15px; }
        .badge { padding: 3px 8px; border-radius: 10px; font-size: 11px; font-weight: bold; }
        .badge-ok { background: #c6f6d5; color: #276749; }
        .badge-warn { background: #fefcbf; color: #975a16; }
        .badge-danger { background: #fed7d7; color: #9b2c2c; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
    </style>
</head>
<body>
<div class="header">
    <h1>📋 Boleta de Calificaciones</h1>
    <p>{{ config('app.name') }} — {{ $fecha }}</p>
</div>

<table style="margin-bottom:15px;">
    <tr>
        <td><strong>Alumno:</strong> {{ $alumno->nombre_completo }}</td>
        <td><strong>Grupo:</strong> {{ $alumno->grupo?->nombre }}</td>
    </tr>
    <tr>
        <td><strong>Materia:</strong> {{ $alumno->grupo?->materia }}</td>
        <td><strong>% Asistencia:</strong> {{ $alumno->porcentaje_asistencia }}%</td>
    </tr>
    <tr>
        <td><strong>Tutor:</strong> {{ $alumno->nombre_padre ?? 'N/A' }}</td>
        <td><strong>Ciclo:</strong> {{ $alumno->grupo?->ciclo_escolar }}</td>
    </tr>
</table>

<h3>Calificaciones por criterio:</h3>
<table>
    <thead>
        <tr>
            <th>Criterio</th>
            <th>Periodo</th>
            <th>Porcentaje</th>
            <th>Calificación</th>
            <th>Ponderado</th>
        </tr>
    </thead>
    <tbody>
        @foreach($alumno->calificaciones as $cal)
        <tr>
            <td>{{ $cal->evaluacion?->nombre }}</td>
            <td>{{ $cal->evaluacion?->periodo ?? '—' }}</td>
            <td>{{ $cal->evaluacion?->porcentaje }}%</td>
            <td>{{ $cal->valor }}</td>
            <td>{{ round($cal->valor * ($cal->evaluacion?->porcentaje / 100), 2) }}</td>
        </tr>
        @endforeach
    </tbody>
</table>

<div class="promedio-box">
    <p style="margin:0;">PROMEDIO FINAL</p>
    <h2>{{ $alumno->promedio }}</h2>
    @if($alumno->promedio >= 8)
        <span style="background:rgba(255,255,255,0.3); padding:3px 10px; border-radius:10px;">Aprobado ✓</span>
    @elseif($alumno->promedio >= 6)
        <span style="background:rgba(255,255,255,0.3); padding:3px 10px; border-radius:10px;">Regular</span>
    @else
        <span style="background:rgba(255,255,255,0.3); padding:3px 10px; border-radius:10px;">En riesgo ⚠</span>
    @endif
</div>

@if($alumno->promedio < 6 || $alumno->porcentaje_asistencia < 70)
<div class="alert">
    ⚠ Este alumno requiere atención:
    @if($alumno->promedio < 6) promedio bajo ({{ $alumno->promedio }}) @endif
    @if($alumno->porcentaje_asistencia < 70) asistencia insuficiente ({{ $alumno->porcentaje_asistencia }}%) @endif
</div>
@endif

<div class="footer">
    Generado el {{ $fecha }} — Sistema Escolar de Robótica e Informática
</div>
</body>
</html>
