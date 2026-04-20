<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; font-size: 11px; color: #1a1a2e; margin: 15px; }
        .header { text-align: center; border-bottom: 3px solid #6c63ff; padding-bottom: 8px; margin-bottom: 15px; }
        .header h1 { color: #6c63ff; font-size: 18px; margin: 0; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #6c63ff; color: white; padding: 7px; text-align: left; }
        td { padding: 6px 8px; border-bottom: 1px solid #eee; vertical-align: top; }
        tr:nth-child(even) { background: #f9f9f9; }
        .tipo { padding: 2px 7px; border-radius: 8px; font-size: 10px; font-weight: bold; display: inline-block; }
        .tipo-conducta { background: #fed7d7; color: #9b2c2c; }
        .tipo-retardo { background: #fefcbf; color: #975a16; }
        .tipo-tarea { background: #bee3f8; color: #2b6cb0; }
        .tipo-otro { background: #e9d8fd; color: #553c9a; }
        .gravedad-grave { color: #e53e3e; font-weight: bold; }
        .gravedad-media { color: #d69e2e; }
        .gravedad-leve { color: #276749; }
        .enviado { color: #276749; }
        .no-enviado { color: #e53e3e; }
        .footer { margin-top: 20px; text-align: center; font-size: 9px; color: #999; }
    </style>
</head>
<body>
<div class="header">
    <h1>📋 Reporte de Incidencias</h1>
    <p>Total: {{ $incidencias->count() }} incidencias | Generado: {{ $fecha }}</p>
</div>

<table>
    <thead>
        <tr>
            <th>Fecha</th>
            <th>Alumno</th>
            <th>Grupo</th>
            <th>Tipo</th>
            <th>Gravedad</th>
            <th>Motivo</th>
            <th>WhatsApp</th>
        </tr>
    </thead>
    <tbody>
        @foreach($incidencias as $inc)
        <tr>
            <td>{{ $inc->fecha->format('d/m/Y') }}</td>
            <td>{{ $inc->alumno?->nombre_completo }}</td>
            <td>{{ $inc->alumno?->grupo?->nombre }}</td>
            <td><span class="tipo tipo-{{ $inc->tipo }}">{{ ucfirst($inc->tipo) }}</span></td>
            <td class="gravedad-{{ $inc->gravedad }}">{{ ucfirst($inc->gravedad) }}</td>
            <td>{{ Str::limit($inc->motivo, 80) }}</td>
            <td class="{{ $inc->enviado_whatsapp ? 'enviado' : 'no-enviado' }}">
                {{ $inc->enviado_whatsapp ? '✓ Enviado' : '✗ Pendiente' }}
            </td>
        </tr>
        @endforeach
    </tbody>
</table>

<div class="footer">
    Sistema Escolar de Robótica e Informática — Generado el {{ $fecha }}
</div>
</body>
</html>
