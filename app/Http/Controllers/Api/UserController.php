<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        try {
            $users = User::with(['unit', 'specialistTeam'])
                         ->select('user_id', 'nip_nrp', 'nama_lengkap', 'email', 'no_telp', 'role', 'unit_id', 'specialist_team_id', 'is_online', 'created_at', 'updated_at')
                         ->orderBy('created_at', 'desc')
                         ->get()
                         ->map(function ($user) {
                             // For display in UserList: technicians show specialist team, others show unit
                             $displayUnit = $user->unit ? $user->unit->nama_unit : 'N/A';
                             if ($user->role === 'technician' && $user->specialistTeam) {
                                 $displayUnit = $user->specialistTeam->nama_team;
                             }
                             
                             return [
                                 'id' => $user->user_id,
                                 'name' => $user->nama_lengkap,
                                 'email' => $user->email,
                                 'nrp' => $user->nip_nrp,
                                 'no_telp' => $user->no_telp,
                                 'role' => $user->role,
                                 'unit' => $user->unit ? $user->unit->nama_unit : 'N/A',
                                 'display_unit' => $displayUnit,
                                 'unit_id' => $user->unit_id,
                                 'specialist_team_id' => $user->specialist_team_id,
                                 'specialist_team_name' => $user->specialistTeam ? $user->specialistTeam->nama_team : null,
                                 'is_online' => $user->is_online,
                                 'created_at' => $user->created_at,
                                 'updated_at' => $user->updated_at,
                             ];
                         });

            return response()->json([
                'success' => true,
                'data' => $users,
                'message' => 'Users retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving users: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama_lengkap' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:user,email',
            'password' => 'required|string|min:6',
            'nip_nrp' => 'required|string|max:50',
            'no_telp' => 'nullable|string|max:20',
            'unit_id' => 'required|exists:unit,unit_id',
            'role' => 'required|in:admin,technician,user,pelapor',
            'specialist_team_id' => 'nullable|exists:specialist_teams,team_id',
            'max_concurrent_tickets' => 'nullable|integer|min:1|max:10',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = User::create([
                'nip_nrp' => $request->nip_nrp,
                'nama_lengkap' => $request->nama_lengkap,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'no_telp' => $request->no_telp,
                'unit_id' => $request->unit_id,
                'role' => $request->role,
                'specialist_team_id' => $request->specialist_team_id,
                'max_concurrent_tickets' => $request->max_concurrent_tickets ?? 10,
                'is_online' => true, // Default online for new users
            ]);

            // Load relationships for response
            $user->load(['unit', 'specialistTeam']);

            // For technicians, show specialist team if available, otherwise show unit
            $displayUnit = $user->unit ? $user->unit->nama_unit : 'N/A';
            if ($user->role === 'technician' && $user->specialistTeam) {
                $displayUnit = $user->specialistTeam->nama_team;
            }

            $responseData = [
                'id' => $user->user_id,
                'name' => $user->nama_lengkap,
                'email' => $user->email,
                'nrp' => $user->nip_nrp,
                'no_telp' => $user->no_telp,
                'role' => $user->role,
                'unit' => $displayUnit,
                'unit_id' => $user->unit_id,
                'specialist_team_id' => $user->specialist_team_id,
                'specialist_team_name' => $user->specialistTeam ? $user->specialistTeam->nama_team : null,
                'is_online' => $user->is_online,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
            ];

            return response()->json([
                'success' => true,
                'data' => $responseData,
                'message' => 'User created successfully'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error creating user: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        try {
            $user = User::with(['unit', 'specialistTeam'])->findOrFail($id);

            // For technicians, show specialist team if available, otherwise show unit
            $displayUnit = $user->unit ? $user->unit->nama_unit : 'N/A';
            if ($user->role === 'technician' && $user->specialistTeam) {
                $displayUnit = $user->specialistTeam->nama_team;
            }

            $responseData = [
                'id' => $user->user_id,
                'name' => $user->nama_lengkap,
                'email' => $user->email,
                'nrp' => $user->nip_nrp,
                'no_telp' => $user->no_telp,
                'role' => $user->role,
                'unit' => $displayUnit,
                'unit_id' => $user->unit_id,
                'specialist_team_id' => $user->specialist_team_id,
                'specialist_team_name' => $user->specialistTeam ? $user->specialistTeam->nama_team : null,
                'is_online' => $user->is_online,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
            ];

            return response()->json([
                'success' => true,
                'data' => $responseData,
                'message' => 'User retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validator = Validator::make($request->all(), [
            'nama_lengkap' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:user,email,' . $id . ',user_id',
            'password' => 'nullable|string|min:6',
            'nip_nrp' => 'required|string|max:50',
            'no_telp' => 'nullable|string|max:20',
            'unit_id' => 'required|exists:unit,unit_id',
            'role' => 'required|in:admin,technician,user,pelapor',
            'specialist_team_id' => 'nullable|exists:specialist_teams,team_id',
            'max_concurrent_tickets' => 'nullable|integer|min:1|max:10',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = User::findOrFail($id);
            
            $updateData = [
                'nip_nrp' => $request->nip_nrp,
                'nama_lengkap' => $request->nama_lengkap,
                'email' => $request->email,
                'no_telp' => $request->no_telp,
                'unit_id' => $request->unit_id,
                'role' => $request->role,
                'specialist_team_id' => $request->specialist_team_id,
                'max_concurrent_tickets' => $request->max_concurrent_tickets ?? 10, // Default 10 untuk teknisi
            ];

            // Only update password if provided
            if ($request->filled('password')) {
                $updateData['password'] = Hash::make($request->password);
            }

            $user->update($updateData);
            $user->load(['unit', 'specialistTeam']);

            // For technicians, show specialist team if available, otherwise show unit
            $displayUnit = $user->unit ? $user->unit->nama_unit : 'N/A';
            if ($user->role === 'technician' && $user->specialistTeam) {
                $displayUnit = $user->specialistTeam->nama_team;
            }

            $responseData = [
                'id' => $user->user_id,
                'name' => $user->nama_lengkap,
                'email' => $user->email,
                'nrp' => $user->nip_nrp,
                'no_telp' => $user->no_telp,
                'role' => $user->role,
                'unit' => $displayUnit,
                'unit_id' => $user->unit_id,
                'specialist_team_id' => $user->specialist_team_id,
                'specialist_team_name' => $user->specialistTeam ? $user->specialistTeam->nama_team : null,
                'is_online' => $user->is_online,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
            ];

            return response()->json([
                'success' => true,
                'data' => $responseData,
                'message' => 'User updated successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error updating user: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Toggle technician online status
     */
    public function toggleOnlineStatus(Request $request, string $id)
    {
        try {
            $user = User::findOrFail($id);
            
            // Only allow for technicians
            if ($user->role !== 'technician') {
                return response()->json([
                    'success' => false,
                    'message' => 'Only technicians can have online status'
                ], 422);
            }

            // Toggle the status
            $user->is_online = !$user->is_online;
            $user->save();

            return response()->json([
                'success' => true,
                'data' => [
                    'user_id' => $user->user_id,
                    'name' => $user->nama_lengkap,
                    'is_online' => $user->is_online
                ],
                'message' => 'Online status updated to ' . ($user->is_online ? 'Online' : 'Offline')
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error toggling online status: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        try {
            $user = User::findOrFail($id);
            
            // Prevent deleting the last admin
            if ($user->role === 'admin') {
                $adminCount = User::where('role', 'admin')->count();
                if ($adminCount <= 1) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Cannot delete the last admin user'
                    ], 422);
                }
            }

            // Check if user has assigned tickets
            $assignedTickets = $user->assignedAduans()->whereIn('status', ['Assigned', 'In_Progress'])->count();
            if ($assignedTickets > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot delete user with active assigned tickets'
                ], 422);
            }

            $user->delete();

            return response()->json([
                'success' => true,
                'message' => 'User deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error deleting user: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get user statistics for dashboard
     */
    public function getStats()
    {
        try {
            $stats = [
                'total' => User::count(),
                'admin' => User::where('role', 'admin')->count(),
                'technician' => User::where('role', 'technician')->count(),
                'pelapor' => User::where('role', 'pelapor')->count(),
            ];

            return response()->json([
                'success' => true,
                'data' => $stats,
                'message' => 'User statistics retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error retrieving user statistics: ' . $e->getMessage()
            ], 500);
        }
    }
}