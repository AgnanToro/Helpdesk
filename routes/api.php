<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UnitController;
use App\Http\Controllers\Api\KategoriController;
use App\Http\Controllers\Api\AduanController;
use App\Http\Controllers\Api\LampiranController;
use App\Http\Controllers\Api\TindakLanjutController;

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
    // Unit routes
    Route::apiResource('units', UnitController::class);
    
    // Kategori routes  
    Route::apiResource('kategoris', KategoriController::class);
    
    // Aduan routes
    Route::apiResource('aduans', AduanController::class);
    Route::get('aduans/{id}/lampirans', [AduanController::class, 'getLampirans']);
    Route::get('aduans/{id}/tindak-lanjuts', [AduanController::class, 'getTindakLanjuts']);
    
    // Lampiran routes
    Route::apiResource('lampirans', LampiranController::class);
    Route::post('lampirans/{id}/upload', [LampiranController::class, 'upload']);
    
    // Tindak Lanjut routes
    Route::apiResource('tindak-lanjuts', TindakLanjutController::class);
});

// Protected routes (perlu auth)
Route::middleware('auth:sanctum')->prefix('v1')->group(function () {
    // Admin only routes
    Route::middleware('role:admin')->group(function () {
        Route::get('dashboard/stats', [AduanController::class, 'getDashboardStats']);
        Route::patch('aduans/{id}/assign', [AduanController::class, 'assignAduan']);
    });
    
    // User specific routes
    Route::get('my-aduans', [AduanController::class, 'myAduans']);
    Route::get('assigned-aduans', [AduanController::class, 'assignedAduans']);
});