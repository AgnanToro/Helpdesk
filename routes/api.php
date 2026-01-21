<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UnitController;
use App\Http\Controllers\Api\KategoriController;
use App\Http\Controllers\Api\AduanController;
use App\Http\Controllers\Api\LampiranController;
use App\Http\Controllers\Api\TindakLanjutController;
use App\Http\Controllers\Api\TechnicianController;
use App\Http\Controllers\Api\ProgressReportController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\SpecialistTeamController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Authentication routes
Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::get('me', [AuthController::class, 'me'])->middleware('auth:sanctum');
});

// Public routes (dapat diakses tanpa auth untuk testing)
Route::prefix('v1')->group(function () {
    // Database users for login form
    Route::get('database-users', [AuthController::class, 'getDatabaseUsers']);
    
    // Unit routes
    Route::apiResource('units', UnitController::class);
    
    // Kategori routes  
    Route::apiResource('kategoris', KategoriController::class);
    
    // Aduan routes
    Route::apiResource('aduans', AduanController::class);
    Route::get('aduans/{id}/lampirans', [AduanController::class, 'getLampirans']);
    Route::get('aduans/{id}/tindak-lanjuts', [AduanController::class, 'getTindakLanjuts']);
    
    // Dispatcher workflow routes
    Route::patch('aduans/{id}/validate', [AduanController::class, 'validateTicket']);
    Route::patch('aduans/{id}/assign', [AduanController::class, 'assignTicket']);
    Route::patch('aduans/{id}/auto-assign', [AduanController::class, 'autoAssignTicket']);
    Route::get('aduans/{id}/suggested-technicians', [AduanController::class, 'getSuggestedTechnicians']);
    Route::patch('aduans/{id}/status', [AduanController::class, 'updateStatus']);
    Route::patch('aduans/{id}/priority', [AduanController::class, 'updatePriority']);
    
    // Lampiran routes
    Route::apiResource('lampirans', LampiranController::class);
    Route::post('lampirans/{id}/upload', [LampiranController::class, 'upload']);
    
    // Tindak Lanjut routes
    Route::apiResource('tindak-lanjuts', TindakLanjutController::class);
    
    // Technician routes
    Route::get('technicians', [TechnicianController::class, 'index']);
    Route::get('technicians/{id}/tickets', [TechnicianController::class, 'assignedTickets']);
    Route::get('technicians/{id}/stats', [TechnicianController::class, 'stats']);
    
    // Progress Report routes
    Route::post('tickets/{ticketId}/progress-reports', [ProgressReportController::class, 'store']);
    Route::get('tickets/{ticketId}/progress-reports', [ProgressReportController::class, 'getByTicket']);
    
    // User Management routes (for admin)
    Route::apiResource('users', UserController::class);
    Route::get('users-stats', [UserController::class, 'getStats']);
    Route::patch('users/{id}/toggle-online', [UserController::class, 'toggleOnlineStatus']);
    
    // Specialist Teams routes
    Route::get('specialist-teams', [SpecialistTeamController::class, 'index']);
    Route::post('specialist-teams', [SpecialistTeamController::class, 'store']);
});

// Protected routes (perlu auth)
Route::middleware('auth:sanctum')->prefix('v1')->group(function () {
    // Admin only routes
    Route::middleware('role:admin')->group(function () {
        Route::get('dashboard/stats', [AduanController::class, 'getDashboardStats']);
        // Route assign already defined in public routes above
    });
    
    // User specific routes
    Route::get('my-aduans', [AduanController::class, 'myAduans']);
    Route::get('assigned-aduans', [AduanController::class, 'assignedAduans']);
});