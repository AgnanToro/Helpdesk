<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Aduan;
use App\Models\User;
use App\Models\Kategori;
use Illuminate\Http\Request;
use Carbon\Carbon;

class AduanController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Aduan::with(['user.unit', 'kategori', 'technician.specialistTeam']);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by prioritas
        if ($request->has('prioritas')) {
            $query->where('prioritas', $request->prioritas);
        }

        // Filter by user_id
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        $aduans = $query->orderBy('tanggal_lapor', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $aduans->map(function ($aduan) {
                return [
                    'id' => $aduan->aduan_id,
                    'title' => $aduan->judul,
                    'description' => $aduan->deskripsi,
                    'category' => $aduan->kategori->nama_kategori ?? null,
                    'priority' => strtolower($aduan->prioritas),
                    'status' => $this->mapStatusForDisplay($aduan->status),
                    'dbStatus' => $aduan->status, // Keep original for admin/technician use
                    'submittedBy' => $aduan->user->nama_lengkap ?? null,
                    'unit' => $aduan->user->unit->nama_unit ?? null,
                    'contactInfo' => $aduan->user->no_telp ?? null,
                    'assignedTo' => $aduan->technician ? 
                        $aduan->technician->nama_lengkap . ' – ' . ($aduan->technician->specialistTeam->nama_team ?? 'General') : null,
                    'technicianName' => $aduan->technician->nama_lengkap ?? null,
                    'createdAt' => $aduan->tanggal_lapor,
                    'updatedAt' => $aduan->last_update,
                ];
            })
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        \Log::info('AduanController store method called', ['request_data' => $request->all()]);
        
        $request->validate([
            'user_id' => 'required|exists:user,user_id',
            'kategori_id' => 'required|exists:kategori,kategori_id',
            'judul' => 'required|string|max:150',
            'deskripsi' => 'nullable|string',
            'prioritas' => 'required|in:low,medium,high,urgent',
            'kontak' => 'nullable|string',
            'foto' => 'nullable|file|mimes:jpeg,png,jpg,mp4,mov,avi,mkv|max:30720', // 30MB max - images and videos
        ]);

        // Handle photo upload
        $fotoPath = null;
            if ($request->hasFile('foto')) {
                $foto = $request->file('foto');
                $fotoName = time() . '_' . $foto->getClientOriginalName();
                $foto->move(public_path('foto'), $fotoName);
                $fotoPath = $fotoName;
            }
        
        // Determine initial status and technician assignment based on priority
        $prioritas = ucfirst($request->prioritas); // Convert to title case for DB
        $isUrgent = strtolower($request->prioritas) === 'urgent';
        
        // For urgent tickets, auto-assign to available technician
        $technicianId = null;
        $status = 'New'; // Default status
        $assignedAt = null;
        $dispatchNotes = null;
        
        if ($isUrgent) {
            // Find available technician with least workload
            $availableTechnician = $this->findAvailableTechnician();
            
            if ($availableTechnician) {
                $technicianId = $availableTechnician->user_id;
                $status = 'Assigned';
                $assignedAt = Carbon::now();
                $dispatchNotes = 'Auto-assigned: Tiket URGENT langsung ditangani teknisi tanpa validasi admin.';
                
                \Log::info('Urgent ticket auto-assigned', [
                    'technician_id' => $technicianId,
                    'technician_name' => $availableTechnician->nama_lengkap,
                    'specialist_team' => $availableTechnician->specialistTeam->nama_team ?? 'General'
                ]);
            } else {
                // No technician available, ticket will be pending for admin to assign manually
                $status = 'New';
                $dispatchNotes = 'URGENT: Tidak ada teknisi tersedia saat ini. Memerlukan penanganan admin segera.';
                
                \Log::warning('Urgent ticket created but no technician available for auto-assignment');
            }
        }
        
        $aduan = Aduan::create([
            'user_id' => $request->user_id,
            'kategori_id' => $request->kategori_id,
            'judul' => $request->judul,
            'deskripsi' => $request->deskripsi,
            'kontak' => $request->kontak,
            'tanggal_lapor' => Carbon::now(),
            'status' => $status,
            'prioritas' => $prioritas,
            'foto' => $fotoPath,
            'technician_id' => $technicianId,
            'assigned_at' => $assignedAt,
            'dispatch_notes' => $dispatchNotes,
            'last_update' => Carbon::now(),
        ]);

        $aduan->load(['user.unit', 'kategori', 'technician.specialistTeam']);

        $responseMessage = 'Aduan created successfully';
        if ($isUrgent && $technicianId) {
            $responseMessage = 'Tiket URGENT berhasil dibuat dan langsung ditugaskan ke teknisi.';
        } elseif ($isUrgent && !$technicianId) {
            $responseMessage = 'Tiket URGENT berhasil dibuat. Menunggu teknisi tersedia untuk penanganan segera.';
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $aduan->aduan_id,
                'title' => $aduan->judul,
                'description' => $aduan->deskripsi,
                'category' => $aduan->kategori->nama_kategori,
                'priority' => strtolower($aduan->prioritas),
                'status' => strtolower($aduan->status),
                'submittedBy' => $aduan->user->nama_lengkap,
                'unit' => $aduan->user->unit->nama_unit,
                'contactInfo' => $aduan->user->no_telp,
                'assignedTo' => $aduan->technician ? 
                    $aduan->technician->nama_lengkap . ' – ' . ($aduan->technician->specialistTeam->nama_team ?? 'General') : null,
                'createdAt' => $aduan->tanggal_lapor,
                'updatedAt' => $aduan->last_update,
                'autoAssigned' => $isUrgent && $technicianId !== null,
            ],
            'message' => $responseMessage
        ], 201);
    }
    
    /**
     * Find available technician with least workload for auto-assignment
     */
    private function findAvailableTechnician()
    {
        // Get all available technicians (online and has capacity)
        $availableTechnicians = User::technicians()
            ->online()
            ->with('specialistTeam')
            ->get()
            ->filter(function ($technician) {
                return $technician->isAvailableForNewTicket();
            });
        
        if ($availableTechnicians->isEmpty()) {
            return null;
        }
        
        // Find technician with least current workload
        return $availableTechnicians->sortBy(function ($technician) {
            return $technician->getCurrentTicketCount();
        })->first();
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $aduan = Aduan::with(['user.unit', 'kategori', 'lampirans', 'tindakLanjuts.user'])
                      ->find($id);

        if (!$aduan) {
            return response()->json([
                'success' => false,
                'message' => 'Aduan not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $aduan->aduan_id,
                'title' => $aduan->judul,
                'description' => $aduan->deskripsi,
                'category' => $aduan->kategori->nama_kategori,
                'priority' => strtolower($aduan->prioritas),
                'status' => strtolower($aduan->status),
                'submittedBy' => $aduan->user->nama_lengkap,
                'unit' => $aduan->user->unit->nama_unit,
                'contactInfo' => $aduan->user->no_telp,
                'ticketContactInfo' => $aduan->kontak,
                'createdAt' => $aduan->tanggal_lapor,
                'updatedAt' => $aduan->last_update,
                'admin_notes' => $aduan->admin_notes,
                'dispatch_notes' => $aduan->dispatch_notes,
                'photo_url' => $aduan->foto ? asset('foto/' . $aduan->foto) : null,
                'attachments' => $aduan->lampirans,
                'followUps' => $aduan->tindakLanjuts->map(function ($tindakLanjut) {
                    return [
                        'id' => $tindakLanjut->tindak_id,
                        'description' => $tindakLanjut->deskripsi,
                        'date' => $tindakLanjut->tanggal,
                        'user' => $tindakLanjut->user->nama_lengkap,
                    ];
                }),
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $aduan = Aduan::find($id);

        if (!$aduan) {
            return response()->json([
                'success' => false,
                'message' => 'Aduan not found'
            ], 404);
        }

        $request->validate([
            'status' => 'sometimes|in:Baru,Diproses,Selesai,Ditolak',
            'prioritas' => 'sometimes|in:Rendah,Sedang,Tinggi',
        ]);

        $updateData = $request->only(['status', 'prioritas']);
        $updateData['last_update'] = Carbon::now();

        $aduan->update($updateData);

        return response()->json([
            'success' => true,
            'data' => $aduan,
            'message' => 'Aduan updated successfully'
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $aduan = Aduan::find($id);

        if (!$aduan) {
            return response()->json([
                'success' => false,
                'message' => 'Aduan not found'
            ], 404);
        }

        $aduan->delete();

        return response()->json([
            'success' => true,
            'message' => 'Aduan deleted successfully'
        ]);
    }

    /**
     * Get dashboard statistics
     */
    public function getDashboardStats()
    {
        $stats = [
            'total' => Aduan::count(),
            'baru' => Aduan::where('status', 'Baru')->count(),
            'diproses' => Aduan::where('status', 'Diproses')->count(),
            'selesai' => Aduan::where('status', 'Selesai')->count(),
            'ditolak' => Aduan::where('status', 'Ditolak')->count(),
            'tinggi' => Aduan::where('prioritas', 'Tinggi')->count(),
            'sedang' => Aduan::where('prioritas', 'Sedang')->count(),
            'rendah' => Aduan::where('prioritas', 'Rendah')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get user's own aduans
     */
    public function myAduans(Request $request)
    {
        $user = $request->user();
        $aduans = Aduan::where('user_id', $user->user_id)
                       ->with(['kategori'])
                       ->orderBy('tanggal_lapor', 'desc')
                       ->get();

        return response()->json([
            'success' => true,
            'data' => $aduans
        ]);
    }

    /**
     * Get assigned aduans (for operators/admins)
     */
    public function assignedAduans(Request $request)
    {
        // This would need additional logic based on assignment system
        $aduans = Aduan::where('status', '!=', 'Selesai')
                       ->with(['user.unit', 'kategori'])
                       ->orderBy('prioritas', 'desc')
                       ->orderBy('tanggal_lapor', 'asc')
                       ->get();

        return response()->json([
            'success' => true,
            'data' => $aduans
        ]);
    }

    /**
     * Validate ticket (Admin Dispatcher)
     */
    public function validateTicket(Request $request, string $id)
    {
        try {
            $request->validate([
                'is_valid' => 'required|boolean',
                'admin_notes' => 'nullable|string',
                'validated_by' => 'required|exists:user,user_id',
            ]);

            $aduan = Aduan::find($id);
            if (!$aduan) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aduan not found'
                ], 404);
            }

        $aduan->update([
            'is_validated' => $request->is_valid,
            'admin_notes' => $request->admin_notes,
            'validated_by' => $request->validated_by,
            'validated_at' => now(),
            'status' => $request->is_valid ? 'Validated' : 'Rejected',
            'last_update' => now(),
        ]);
        
        \Log::info('Ticket validation updated', [
            'ticket_id' => $id,
            'is_validated' => $request->is_valid,
            'status' => $request->is_valid ? 'Validated' : 'Rejected',
            'validated_by' => $request->validated_by
        ]);
        
        return response()->json([
                'success' => true,
                'message' => $request->is_valid ? 'Ticket validated successfully' : 'Ticket rejected',
                'data' => $aduan->fresh()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error validating ticket: ' . $e->getMessage(),
                'error' => $e->getTrace()
            ], 500);
        }
    }

    /**
     * Assign ticket to technician (Admin Dispatcher)
     */
    public function assignTicket(Request $request, string $id)
    {
        try {
            $request->validate([
                'technician_id' => 'required|exists:user,user_id',
                'admin_notes' => 'nullable|string',
                'assigned_by' => 'required|exists:user,user_id',
            ]);

            $aduan = Aduan::find($id);
            if (!$aduan) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aduan not found'
                ], 404);
            }

            $aduan->update([
                'technician_id' => $request->technician_id,
                'dispatch_notes' => $request->admin_notes,
                'assigned_by' => $request->assigned_by,
                'assigned_at' => now(),
                'status' => 'Assigned',
                'last_update' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Ticket assigned successfully',
                'data' => $aduan->fresh()->load(['user.unit', 'kategori'])
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error assigning ticket: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update ticket status (Technician)
     */
    public function updateStatus(Request $request, string $id)
    {
        try {
            $request->validate([
                'status' => 'required|in:New,Pending,Rejected,Validated,Assigned,In_Progress,Completed,Closed',
                'technician_notes' => 'nullable|string',
                'technician_id' => 'nullable|exists:user,user_id',
                'user_notes' => 'nullable|string',
            ]);

            $aduan = Aduan::find($id);
            if (!$aduan) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aduan not found'
                ], 404);
            }

            $aduan->update([
                'status' => $request->status,
                'last_update' => now(),
            ]);

            // Add tindak lanjut if notes provided
            if ($request->technician_notes && $request->technician_id) {
                $aduan->tindakLanjuts()->create([
                    'user_id' => $request->technician_id,
                    'deskripsi' => $request->technician_notes,
                    'tanggal' => now(),
                ]);
            } elseif ($request->user_notes) {
                // Handle user validation notes
                $aduan->tindakLanjuts()->create([
                    'user_id' => auth()->id() ?? $aduan->user_id, // Use current user or original submitter
                    'deskripsi' => $request->user_notes,
                    'tanggal' => now(),
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Status updated successfully',
                'data' => $aduan->fresh()
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error updating status: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update ticket priority
     */
    public function updatePriority(Request $request, string $id)
    {
        $request->validate([
            'priority' => 'required|in:Low,Medium,High,Urgent',
            'priority_reason' => 'nullable|string',
        ]);

        $aduan = Aduan::find($id);
        if (!$aduan) {
            return response()->json([
                'success' => false,
                'message' => 'Aduan not found'
            ], 404);
        }

        $aduan->update([
            'prioritas' => $request->priority,
            'priority_reason' => $request->priority_reason,
            'last_update' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Priority updated successfully',
            'data' => $aduan->fresh()
        ]);
    }

    /**
     * Map database status to frontend display status
     * Status flow: New → Approved → Assigned → In_Progress → Completed → Closed
     */
    private function mapStatusForDisplay($dbStatus)
    {
        $statusMapping = [
            'New' => 'new',           // New ticket from user
            'Validated' => 'validated', // Validated by admin
            'Approved' => 'validated', // Legacy mapping for compatibility
            'Assigned' => 'assigned', // Assigned to technician
            'In_Progress' => 'in_progress', // Being worked on by technician
            'Completed' => 'completed',  // Work completed by technician
            'Closed' => 'closed',      // Closed by admin after review
            'Rejected' => 'rejected'   // Rejected by admin
        ];

        return $statusMapping[$dbStatus] ?? 'new';
    }

    /**
     * Map frontend status to database status (for updates)
     */
    private function mapStatusFromDisplay($displayStatus, $userRole = 'user')
    {
        // Different mappings based on user role
        if ($userRole === 'technician') {
            $statusMapping = [
                'in_progress' => 'In_Progress',
                'resolved' => 'Completed',
                'closed' => 'Closed'
            ];
        } else {
            // For regular users, they can't change much
            $statusMapping = [
                'open' => 'New',
                'closed' => 'Closed'
            ];
        }

        return $statusMapping[$displayStatus] ?? 'New';
    }

    /**
     * Auto-assign ticket to best available technician based on category and specialty
     */
    public function autoAssignTicket(Request $request, string $id)
    {
        $aduan = Aduan::with(['kategori'])->find($id);
        if (!$aduan) {
            return response()->json([
                'success' => false,
                'message' => 'Aduan not found'
            ], 404);
        }

        $recommendedTechnician = $this->findBestTechnician($aduan);
        
        if (!$recommendedTechnician) {
            return response()->json([
                'success' => false,
                'message' => 'No available technician found for this category',
                'alternatives' => $this->getAlternativeTechnicians($aduan)
            ], 404);
        }

        // Auto-assign to the best technician
        $aduan->update([
            'technician_id' => $recommendedTechnician->user_id,
            'assigned_by' => $request->input('assigned_by'),
            'assigned_at' => now(),
            'status' => 'Assigned',
            'dispatch_notes' => 'Auto-assigned based on specialty matching',
            'last_update' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Ticket auto-assigned successfully',
            'data' => [
                'ticket' => $aduan->fresh()->load(['user.unit', 'kategori']),
                'assigned_to' => [
                    'id' => $recommendedTechnician->user_id,
                    'name' => $recommendedTechnician->nama_lengkap,
                    'specialties' => $recommendedTechnician->specialties,
                    'workload' => $recommendedTechnician->getWorkloadPercentage() . '%',
                    'current_tickets' => $recommendedTechnician->getCurrentTicketCount(),
                ]
            ]
        ]);
    }

    /**
     * Get suggested technicians for manual assignment
     */
    public function getSuggestedTechnicians(string $id)
    {
        $aduan = Aduan::with(['kategori'])->find($id);
        if (!$aduan) {
            return response()->json([
                'success' => false,
                'message' => 'Aduan not found'
            ], 404);
        }

        $technicians = $this->getSortedTechnicians($aduan);

        return response()->json([
            'success' => true,
            'data' => $technicians->map(function ($tech) use ($aduan) {
                return [
                    'id' => $tech->user_id,
                    'name' => $tech->nama_lengkap,
                    'specialties' => $tech->specialties,
                    'is_online' => $tech->is_online,
                    'workload_percentage' => $tech->getWorkloadPercentage(),
                    'current_tickets' => $tech->getCurrentTicketCount(),
                    'max_tickets' => $tech->max_concurrent_tickets,
                    'is_available' => $tech->isAvailableForNewTicket(),
                    'relevance_score' => $this->calculateRelevanceScore($tech, $aduan),
                ];
            })
        ]);
    }

    /**
     * Find the best available technician for a ticket
     */
    private function findBestTechnician($aduan)
    {
        $technicians = $this->getSortedTechnicians($aduan);
        return $technicians->first();
    }

    /**
     * Get technicians sorted by relevance and availability
     */
    private function getSortedTechnicians($aduan)
    {
        $categoryName = strtolower($aduan->kategori->nama_kategori);
        $specialty = $this->mapCategoryToSpecialty($categoryName);

        return User::technicians()
                   ->online()
                   ->get()
                   ->filter(function ($technician) {
                       return $technician->isAvailableForNewTicket();
                   })
                   ->sortByDesc(function ($technician) use ($aduan) {
                       return $this->calculateRelevanceScore($technician, $aduan);
                   })
                   ->values();
    }

    /**
     * Calculate relevance score for technician-ticket matching
     */
    private function calculateRelevanceScore($technician, $aduan)
    {
        $score = 0;
        $categoryName = strtolower($aduan->kategori->nama_kategori);
        $requiredSpecialty = $this->mapCategoryToSpecialty($categoryName);

        // Base score for specialty match
        if ($technician->hasSpecialty($requiredSpecialty)) {
            $score += 100;
        }

        // Bonus for general support specialists
        if ($technician->hasSpecialty('General')) {
            $score += 30;
        }

        // Workload penalty (prefer less busy technicians)
        $workloadPenalty = $technician->getWorkloadPercentage();
        $score -= $workloadPenalty;

        // Priority bonus
        if ($aduan->prioritas === 'Urgent') {
            $score += 20;
        } elseif ($aduan->prioritas === 'High') {
            $score += 10;
        }

        return $score;
    }

    /**
     * Map ticket category to technician specialty
     */
    private function mapCategoryToSpecialty($categoryName)
    {
        $mappings = [
            // Hardware Team
            'hardware' => 'Hardware Team',
            'komputer' => 'Hardware Team', 
            'printer' => 'Hardware Team',
            'server' => 'Hardware Team',
            'proyektor' => 'Hardware Team',
            'scanner' => 'Hardware Team',
            'pc' => 'Hardware Team',
            'laptop' => 'Hardware Team',
            
            // Network Team
            'network' => 'Network Team',
            'jaringan' => 'Network Team',
            'internet' => 'Network Team',
            'wifi' => 'Network Team',
            'koneksi' => 'Network Team',
            'router' => 'Network Team',
            'switch' => 'Network Team',
            
            // Software Team
            'software' => 'Software Team',
            'aplikasi' => 'Software Team',
            'sistem' => 'Software Team',
            'email' => 'Software Team',
            'program' => 'Software Team',
            'operating' => 'Software Team',
            
            // IT Support Team (general issues)
            'akun' => 'IT Support Team',
            'password' => 'IT Support Team',
            'login' => 'IT Support Team',
            'access' => 'IT Support Team',
            'user' => 'IT Support Team',
            'permission' => 'IT Support Team',
            'support' => 'IT Support Team',
        ];

        foreach ($mappings as $keyword => $specialty) {
            if (str_contains($categoryName, $keyword)) {
                return $specialty;
            }
        }

        return 'IT Support Team'; // Default fallback to general support
    }

    /**
     * Get alternative technicians when auto-assignment fails
     */
    private function getAlternativeTechnicians($aduan)
    {
        return User::technicians()
                   ->get()
                   ->map(function ($tech) use ($aduan) {
                       return [
                           'id' => $tech->user_id,
                           'name' => $tech->nama_lengkap,
                           'specialties' => $tech->specialties,
                           'is_online' => $tech->is_online,
                           'is_available' => $tech->isAvailableForNewTicket(),
                           'workload_percentage' => $tech->getWorkloadPercentage(),
                           'relevance_score' => $this->calculateRelevanceScore($tech, $aduan),
                       ];
                   })
                   ->sortByDesc('relevance_score')
                   ->take(5)
                   ->values();
    }
}
