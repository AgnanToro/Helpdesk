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
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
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
                'unit' => $user->unit->nama_unit ?? null,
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
}
