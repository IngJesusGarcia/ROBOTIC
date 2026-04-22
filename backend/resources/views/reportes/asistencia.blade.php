<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; font-size: 11px; color: #333; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #10b981; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { color: #065f46; font-size: 20px; margin: 0; }
        .stats-grid { width: 100%; margin-bottom: 30px; }
        .stats-item { background: #ecfdf5; padding: 15px; border-radius: 8px; text-align: center; border: 1px solid #a7f3d0; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #10b981; color: white; padding: 8px; text-align: left; }
        td { padding: 8px; border-bottom: 1px solid #e5e7eb; }
        .presente { color: #059669; font-weight: bold; }
        .ausente { color: #dc2626; font-weight: bold; }
        .retardo { color: #d97706; font-weight: bold; }
        .justificado { color: #2563eb; font-weight: bold; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Reporte de Asistencia {{ $tipo == 'individual' ? 'Individual' : 'Grupal' }}</h1>
        <p>
            @if($tipo == 'individual') Alumno: {{ $alumno->nombre }} | @endif
            Grupo: {{ $grupo->nombre }} | 
            Rango: {{ $fechaInicio }} al {{ $fechaFin }}
        </p>
    </div>

    @if($tipo == 'individual')
    <table class="stats-grid">
        <tr>
            <td style="width: 25%;">
                <div class="stats-item"><strong>Clases</strong><br>{{ $stats['total'] }}</div>
            </td>
            <td style="width: 25%;">
                <div class="stats-item"><strong>Asistencias</strong><br>{{ $stats['presente'] }}</div>
            </td>
            <td style="width: 25%;">
                <div class="stats-item"><strong>Faltas</strong><br>{{ $stats['ausente'] }}</div>
            </td>
            <td style="width: 25%;">
                <div class="stats-item"><strong>% Final</strong><br>{{ $stats['porcentaje'] }}%</div>
            </td>
        </tr>
    </table>

    <table>
        <thead>
            <tr>
                <th>Fecha</th>
                <th>Estado</th>
            </tr>
        </thead>
        <tbody>
            @foreach($asistencias as $asis)
            <tr>
                <td>{{ $asis->fecha }}</td>
                <td class="{{ $asis->estado }}">{{ ucfirst($asis->estado) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @else
    <table>
        <thead>
            <tr>
                <th>Alumno</th>
                <th style="text-align: center;">Total</th>
                <th style="text-align: center;">Asis.</th>
                <th style="text-align: center;">Faltas</th>
                <th style="text-align: center;">Ret.</th>
                <th style="text-align: center;">%</th>
            </tr>
        </thead>
        <tbody>
            @foreach($reporte as $al)
            <tr>
                <td>{{ $al['nombre'] }}</td>
                <td style="text-align: center;">{{ $al['stats']['total'] }}</td>
                <td style="text-align: center;">{{ $al['stats']['presente'] }}</td>
                <td style="text-align: center;">{{ $al['stats']['ausente'] }}</td>
                <td style="text-align: center;">{{ $al['stats']['retardo'] }}</td>
                <td style="text-align: center; font-weight: bold;">{{ $al['stats']['porcentaje'] }}%</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @endif

    <div class="footer">
        Generado el {{ date('d/m/Y H:i') }}
    </div>
</body>
</html>
