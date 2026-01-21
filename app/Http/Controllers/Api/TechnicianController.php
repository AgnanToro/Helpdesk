<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class TechnicianController extends Controller
{
    /**
     * Get all technicians with their current workload
     */
    public function index()
    {
        $technicians = User::where('role', 'technician')
                          ->with(['unit', 'specialistTeam'])
                          ->get()
                          ->map(function ($user) {
                              // Calculate current workload (count active tickets)
                              $currentLoad = $user->assignedAduans()
                                                 ->whereIn('status', ['Assigned', 'In_Progress'])
                                                 ->count();
                              
                              return [
                                  'id' => $user->user_id,
                                  'name' => $user->nama_lengkap,
                                  'email' => $user->email,
                                  'specialties' => $user->specialistTeam ? [$user->specialistTeam->nama_team] : ['General'],
                                  'team_name' => $user->specialistTeam->nama_team ?? 'General',
                                  'team_color' => $user->specialistTeam->color ?? '#6B7280',
                                  'currentLoad' => $currentLoad,
                                  'maxLoad' => $user->max_concurrent_tickets ?? 10, // Default 10 if not set
                                  'isOnline' => (bool) $user->is_online,
                                  'unit' => $user->unit->nama_unit ?? 'Unknown'
                              ];
                          });

        return response()->json([
            'success' => true,
            'data' => $technicians
        ]);
    }

    /**
     * Get technician specialties based on their profile or past assignments
     */
    private function getTechnicianSpecialties(User $user)
    {
        // This could be enhanced to be dynamic based on past assignments
        // For now, return some default specialties
        $allSpecialties = ['Hardware', 'Software', 'Network', 'Database', 'Security', 'Server'];
        
        // Could analyze past successful assignments to determine specialties
        // For demo purposes, assign random specialties
        return array_slice($allSpecialties, 0, rand(2, 4));
    }

    /**
     * Get technician's assigned tickets
     */
    public function assignedTickets(Request $request, $technicianId)
    {
        $technician = User::find($technicianId);
        if (!$technician || $technician->role !== 'technician') {
            return response()->json([
                'success' => false,
                'message' => 'Technician not found'
            ], 404);
        }

        $tickets = $technician->assignedAduans()
                             ->with(['user.unit', 'kategori', 'assignedBy'])
                             ->orderBy('prioritas', 'desc')
                             ->orderBy('assigned_at', 'asc')
                             ->get()
                             ->map(function ($aduan) {
                                 return [
                                     'id' => $aduan->aduan_id,
                                     'title' => $aduan->judul,
                                     'description' => $aduan->deskripsi,
                                     'category' => $aduan->kategori->nama_kategori,
                                     'priority' => strtolower($aduan->prioritas),
                                     'status' => strtolower($aduan->status),
                                     'submittedBy' => $aduan->user->nama_lengkap,
                                     'unit' => $aduan->user->unit->nama_unit,
                                     'assignedAt' => $aduan->assigned_at,
                                     'adminNotes' => $aduan->admin_notes,
                                     'dispatchNotes' => $aduan->dispatch_notes,
                                     'createdAt' => $aduan->tanggal_lapor,
                                     'updatedAt' => $aduan->last_update,
                                 ];
                             });

        return response()->json([
            'success' => true,
            'data' => $tickets
        ]);
    }

    /**
     * Get technician statistics
     */
    public function stats(Request $request, $technicianId)
    {
        $technician = User::find($technicianId);
        if (!$technician || $technician->role !== 'technician') {
            return response()->json([
                'success' => false,
                'message' => 'Technician not found'
            ], 404);
        }

        $stats = [
            'assigned' => $technician->assignedAduans()->where('status', 'Assigned')->count(),
            'in_progress' => $technician->assignedAduans()->where('status', 'In_Progress')->count(),
            'completed_today' => $technician->assignedAduans()
                                           ->where('status', 'Completed')
                                           ->whereDate('last_update', today())
                                           ->count(),
            'total_completed' => $technician->assignedAduans()->where('status', 'Completed')->count(),
            'urgent_tickets' => $technician->assignedAduans()
                                          ->where('prioritas', 'Urgent')
                                          ->whereIn('status', ['Assigned', 'In_Progress'])
                                          ->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }
}
