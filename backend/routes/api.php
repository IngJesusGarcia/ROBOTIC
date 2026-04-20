<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\GrupoController;
use App\Http\Controllers\Api\AlumnoController;
use App\Http\Controllers\Api\AsistenciaController;
use App\Http\Controllers\Api\PeriodoController;
use App\Http\Controllers\Api\CalificacionController;
use App\Http\Controllers\Api\ProyectoController;
use App\Http\Controllers\Api\IncidenciaController;
use App\Http\Controllers\Api\ReporteController;
use App\Http\Controllers\Api\PlaneacionController;
use App\Http\Controllers\Api\AsistenteController;
use App\Http\Controllers\Api\FormaEvaluarController;

Route::prefix('v1')->group(function () {

    // ── Dashboard ────────────────────────────────────────────
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // ── Grupos ───────────────────────────────────────────────
    Route::apiResource('grupos', GrupoController::class);

    // ── Alumnos ──────────────────────────────────────────────
    Route::post('/alumnos/bulk', [AlumnoController::class, 'bulkStore']);
    Route::apiResource('alumnos', AlumnoController::class);

    // ── Asistencia ───────────────────────────────────────────
    Route::get('/asistencias',                      [AsistenciaController::class, 'index']);
    Route::post('/asistencias/bulk',                [AsistenciaController::class, 'bulkStore']);
    Route::get('/asistencias/alumno/{alumno}',      [AsistenciaController::class, 'porcentajeAlumno']);

    // ── Periodos (Trimestres / Bimestres) ────────────────────
    Route::apiResource('periodos', PeriodoController::class);

    // ── Calificaciones ───────────────────────────────────────
    Route::get('/calificaciones/alumno/{alumno}',   [CalificacionController::class, 'porAlumno']);
    Route::get('/calificaciones/grupo',             [CalificacionController::class, 'porGrupo']);
    Route::post('/calificaciones/bulk',             [CalificacionController::class, 'bulkStore']);
    Route::post('/calificaciones/explicacion-ia',   [CalificacionController::class, 'generarExplicacion']);

    // ── Formas de Evaluar ────────────────────────────────────
    Route::apiResource('formas-evaluar', FormaEvaluarController::class);
    Route::post('/formas-evaluar/sugerir-ia',       [FormaEvaluarController::class, 'sugerirIA']);

    // ── Planeaciones NEM ─────────────────────────────────────
    Route::apiResource('planeaciones', PlaneacionController::class);
    Route::post('/planeaciones/generar-ia',         [PlaneacionController::class, 'generarPlaneacion']);

    // ── Asistente NEM ────────────────────────────────────────
    Route::post('/asistente-nem',                   [AsistenteController::class, 'chat']);

    // ── Proyectos + Rúbricas ─────────────────────────────────
    Route::apiResource('proyectos', ProyectoController::class);
    Route::post('/proyectos/{proyecto}/rubricas',           [ProyectoController::class, 'storeRubrica']);
    Route::put('/rubricas/{rubrica}',                       [ProyectoController::class, 'updateRubrica']);
    Route::delete('/rubricas/{rubrica}',                    [ProyectoController::class, 'destroyRubrica']);
    Route::get('/proyectos/{proyecto}/calificaciones',      [ProyectoController::class, 'calificacionesPorProyecto']);
    Route::post('/proyectos/calificacion-rubrica',          [ProyectoController::class, 'guardarCalificacionRubrica']);

    // ── Incidencias + IA + WhatsApp ──────────────────────────
    // IMPORTANTE: rutas específicas ANTES del apiResource para evitar conflicto con {id}
    Route::post('/incidencias/generar-texto-ia',             [IncidenciaController::class, 'generarTextoIA']);
    Route::apiResource('incidencias', IncidenciaController::class);
    Route::patch('/incidencias/{incidencia}/marcar-enviado', [IncidenciaController::class, 'marcarEnviado']);
    Route::get('/incidencias/{incidencia}/whatsapp-url',     [IncidenciaController::class, 'whatsappUrl']);

    // ── Reportes PDF ─────────────────────────────────────────
    Route::get('/reportes/boleta/{alumno}',         [ReporteController::class, 'boletaAlumno']);
    Route::get('/reportes/grupo/{grupo}',           [ReporteController::class, 'reporteGrupo']);
    Route::get('/reportes/incidencias',             [ReporteController::class, 'incidencias']);
});
