<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; font-size: 11px; color: #333; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #ef4444; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { color: #991b1b; font-size: 20px; margin: 0; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #ef4444; color: white; padding: 8px; text-align: left; }
        td { padding: 8px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
        .grave { color: #991b1b; font-weight: bold; }
        .media { color: #b45309; }
        .leve { color: #1e40af; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Bitácora de Incidencias {{ $tipo == 'individual' ? 'Individual' : 'Grupal' }}</h1>
        <p>
            @if($tipo == 'individual') Alumno: {{ $alumno->nombre }} | @endif
            Grupo: {{ $grupo->nombre }}
        </p>
    </div>

    <table>
        <thead>
            <tr>
                @if($tipo == 'grupal') <th style="width: 150px;">Alumno</th> @endif
                <th style="width: 80px;">Fecha</th>
                <th style="width: 80px;">Tipo</th>
                <th style="width: 70px;">Gravedad</th>
                <th>Motivo / Descripción</th>
            </tr>
        </thead>
        <tbody>
            @foreach($incidencias as $inc)
            <tr>
                @if($tipo == 'grupal') <td>{{ $inc->alumno->nombre }}</td> @endif
                <td>{{ $inc->fecha }}</td>
                <td>{{ ucfirst($inc->tipo) }}</td>
                <td class="{{ $inc->gravedad }}">{{ ucfirst($inc->gravedad) }}</td>
                <td>
                    <strong>Motivo:</strong> {{ $inc->motivo }}<br>
                    <span style="font-style: italic; color: #666;">{{ $inc->descripcion_ia }}</span>
                </td>
            </tr>
            @endforeach
            @if($incidencias->count() == 0)
            <tr>
                <td colspan="{{ $tipo == 'grupal' ? 5 : 4 }}" style="text-align: center; color: #999;">No hay incidencias registradas.</td>
            </tr>
            @endif
        </tbody>
    </table>

    <div class="footer">
        Generado el {{ date('d/m/Y H:i') }}
    </div>
</body>
</html>
