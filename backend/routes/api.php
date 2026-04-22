<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\GrupoController;
use App\Http\Controllers\Api\AlumnoController;
use App\Http\Controllers\Api\PeriodoController;
use App\Http\Controllers\Api\AsistenciaController;
use App\Http\Controllers\Api\CalificacionController;
use App\Http\Controllers\Api\IncidenciaController;
use App\Http\Controllers\Api\PlaneacionController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EquipoController;
use App\Http\Controllers\Api\FormaEvaluarController;
use App\Http\Controllers\Api\AsistenteController;
use App\Http\Controllers\Api\ReportController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Core CRUDs
    Route::apiResource('grupos', GrupoController::class);
    Route::post('/alumnos/bulk', [AlumnoController::class, 'storeBulk']);
    Route::apiResource('alumnos', AlumnoController::class);
    Route::apiResource('periodos', PeriodoController::class);
    Route::apiResource('formas-evaluar', FormaEvaluarController::class)->parameters(['formas-evaluar' => 'formaEvaluar']);
    
    // Attendance
    Route::get('/asistencias', [AsistenciaController::class, 'getByDate']);
    Route::post('/asistencias/bulk', [AsistenciaController::class, 'storeBulk']);

    // Grades
    Route::get('/calificaciones', [CalificacionController::class, 'getByContext']);
    Route::post('/calificaciones/bulk', [CalificacionController::class, 'storeBulk']);

    // Incidences
    Route::apiResource('incidencias', IncidenciaController::class);
    Route::post('/incidencias/{id}/whatsapp-sent', [IncidenciaController::class, 'registerWhatsappSent']);

    // NEM Planning
    Route::apiResource('planeaciones', PlaneacionController::class)->parameters(['planeaciones' => 'planeacion']);

    // AI Assistant
    Route::post('/asistente/chat', [AsistenteController::class, 'chat']);

    // Teams
    Route::apiResource('equipos', EquipoController::class);

    // Reports
    Route::get('/reportes/boleta/{alumno}/{periodo}', [ReportController::class, 'boletaAlumno']);
    Route::get('/reportes/boleta-grupo/{grupo}/{periodo}', [ReportController::class, 'boletaGrupo']);
    Route::get('/reportes/asistencia/alumno/{alumno}', [ReportController::class, 'asistenciaAlumno']);
    Route::get('/reportes/asistencia/grupo/{grupo}', [ReportController::class, 'asistenciaGrupo']);
    Route::get('/reportes/incidencias/alumno/{alumno}', [ReportController::class, 'incidenciasAlumno']);
    Route::get('/reportes/incidencias/grupo/{grupo}', [ReportController::class, 'incidenciasGrupo']);
});
