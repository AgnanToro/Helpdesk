<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SpecialistTeamController extends Controller
{
    /**
     * Get all specialist teams
     */
    public function index()
    {
        try {
            $teams = DB::table('specialist_teams')
                       ->select('team_id', 'nama_team', 'deskripsi', 'color')
                       ->where('is_active', 1)
                       ->orderBy('nama_team')
                       ->get();

            return response()->json([
                'success' => true,
                'data' => $teams,
                'message' => 'Specialist teams retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving specialist teams: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created specialist team
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama_team' => 'required|string|max:100',
            'deskripsi' => 'nullable|string',
            'color' => 'required|string|regex:/^#[0-9A-Fa-f]{6}$/',
        ]);

        try {
            $teamId = DB::table('specialist_teams')->insertGetId([
                'nama_team' => $request->nama_team,
                'deskripsi' => $request->deskripsi,
                'color' => $request->color,
                'is_active' => 1,
                'created_at' => now(),
                'updated_at' => now()
            ]);

            $team = DB::table('specialist_teams')->where('team_id', $teamId)->first();

            return response()->json([
                'success' => true,
                'data' => $team,
                'message' => 'Specialist team created successfully'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error creating specialist team: ' . $e->getMessage()
            ], 500);
        }
    }
}