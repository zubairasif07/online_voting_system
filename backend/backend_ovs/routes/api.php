<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\CommissionController;
use App\Http\Controllers\VoterController;

// Auth routes (public)
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/reset_password', [AuthController::class, 'resetPassword']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Admin routes
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/users', [AdminController::class, 'getUsers']);
        Route::put('/users', [AdminController::class, 'updateUser']);
        Route::delete('/users', [AdminController::class, 'deleteUser']);
        // verification delegated to commission; admins cannot verify other admins/commission
        // keep read/update/delete user endpoints for admin
        
        Route::post('/elections', [AdminController::class, 'createElection']);
        Route::get('/elections', [AdminController::class, 'getElections']);
        Route::put('/elections', [AdminController::class, 'updateElection']);
        Route::delete('/elections', [AdminController::class, 'deleteElection']);
        Route::post('/elections/status', [AdminController::class, 'updateElectionStatus']);
        
        Route::post('/candidates', [AdminController::class, 'createCandidate']);
        Route::get('/candidates', [AdminController::class, 'getCandidates']);
        Route::put('/candidates', [AdminController::class, 'updateCandidate']);
        Route::delete('/candidates', [AdminController::class, 'deleteCandidate']);
    });

    // Commission routes
    Route::middleware('commission')->prefix('commission')->group(function () {
        Route::get('/dashboard', [CommissionController::class, 'dashboard']);
        // commission can verify users (admins/commission) registrations
        Route::post('/verify_user', [AdminController::class, 'verifyUser']);
        Route::post('/verify_candidate', [CommissionController::class, 'verifyCandidate']);
        Route::post('/manage_results', [CommissionController::class, 'manageResults']);
        Route::post('/takeover', [CommissionController::class, 'takeoverElection']);
        Route::get('/election_details', [CommissionController::class, 'getElectionDetails']);
        Route::get('/download_results', [CommissionController::class, 'downloadResults']);
    });

    // Voter routes
    Route::prefix('voter')->group(function () {
        Route::get('/dashboard', [VoterController::class, 'dashboard']);
        Route::get('/candidates', [VoterController::class, 'getCandidates']);
        Route::post('/vote', [VoterController::class, 'castVote']);
        Route::get('/results', [VoterController::class, 'getResults']);
        Route::get('/vote_status', [VoterController::class, 'getVoteStatus']);
    });

    // Live stream for votes (polling-friendly endpoint)
    Route::get('/stream/votes', [\App\Http\Controllers\StreamController::class, 'votes']);
});

// Public SSE stream for user verification events (we accept token via query param)
Route::get('/stream/users', [\App\Http\Controllers\StreamController::class, 'users']);
