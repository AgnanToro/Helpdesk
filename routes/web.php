<?php

use Illuminate\Support\Facades\Route;

// Main application route - Landing Page & React App
Route::get('/', function () {
    return view('app');
});

// Landing page specific route (optional, since React handles routing)
Route::get('/landing', function () {
    return view('app');
});

// Dashboard route
Route::get('/dashboard', function () {
    return view('app');
});

// Catch-all route untuk React Router (Single Page Application)
Route::get('/{any}', function () {
    return view('app');
})->where('any', '.*');
