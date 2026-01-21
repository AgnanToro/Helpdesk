<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'nrp' => 'required|string',
            'password' => 'required',
        ]);

        $user = User::where('nip_nrp', $request->nrp)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'nrp' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'user' => [
                'id' => $user->user_id,
                'name' => $user->nama_lengkap,
                'nrp' => $user->nip_nrp,
                'email' => $user->email,
                'role' => $user->role,
                'unit' => $user->role === 'technician' && $user->specialistTeam ? 
                    $user->specialistTeam->nama_team : 
                    ($user->unit->nama_unit ?? null),
            ],
            'token' => $token,
        ]);
    }

    public function register(Request $request)
    {
        $request->validate([
            'nama_lengkap' => 'required|string|max:100',
            'email' => 'required|string|email|max:100|unique:user',
            'password' => 'required|string|min:8',
            'nip_nrp' => 'nullable|string|max:50',
            'no_telp' => 'nullable|string|max:20',
            'role' => 'required|in:admin,operator,pelapor',
            'unit_id' => 'required|exists:unit,unit_id',
        ]);

        $user = User::create([
            'nama_lengkap' => $request->nama_lengkap,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'nip_nrp' => $request->nip_nrp,
            'no_telp' => $request->no_telp,
            'role' => $request->role,
            'unit_id' => $request->unit_id,
        ]);

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'user' => [
                'id' => $user->user_id,
                'name' => $user->nama_lengkap,
                'nrp' => $user->nip_nrp,
                'email' => $user->email,
                'role' => $user->role,
                'unit' => $user->unit->nama_unit ?? null,
            ],
            'token' => $token,
        ], 201);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully',
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();
        
        return response()->json([
            'success' => true,
            'user' => [
                'id' => $user->user_id,
                'name' => $user->nama_lengkap,
                'nrp' => $user->nip_nrp,
                'email' => $user->email,
                'role' => $user->role,
                'unit' => $user->unit->nama_unit ?? null,
            ],
        ]);
    }

    public function getDatabaseUsers()
    {
        try {
            // Ambil beberapa user dari database untuk ditampilkan di login form
            $users = User::with(['unit', 'specialistTeam'])
                ->whereIn('role', ['admin', 'technician', 'pelapor'])
                ->take(6) // Ambil 6 user untuk contoh
                ->get()
                ->map(function ($user) {
                    return [
                        'role' => ucfirst($user->role),
                        'nrp' => $user->nip_nrp,
                        'name' => $user->nama_lengkap,
                        'unit' => $user->specialistTeam ? $user->specialistTeam->nama_team : ($user->unit->nama_unit ?? 'TIK'),
                        'team_color' => $user->specialistTeam ? $user->specialistTeam->color : '#6B7280'
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $users
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching users',
                'data' => []
            ], 500);
        }
    }
}
