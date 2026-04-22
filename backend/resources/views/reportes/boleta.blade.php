<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Reporte de Calificaciones</title>
    <style>
        body { font-family: sans-serif; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .header { text-align: center; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Boleta de Calificaciones</h1>
        <p>Grupo: {{ $grupo->nombre }} | Materia: {{ $grupo->materia }}</p>
        <p>Periodo: {{ $periodo->nombre }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th>Alumno</th>
                <th>Promedio</th>
                <th>Explicación IA</th>
            </tr>
        </thead>
        <tbody>
            @foreach($reporte as $item)
                <tr>
                    <td>{{ $item['nombre'] }}</td>
                    <td>{{ $item['promedio'] }}</td>
                    <td>{{ $item['explicacion'] }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
