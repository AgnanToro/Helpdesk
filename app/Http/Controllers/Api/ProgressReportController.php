<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProgressReport;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProgressReportController extends Controller
{
    /**
     * Store a new progress report
     */
    public function store(Request $request)
    {
        try {
            $request->validate([
                'ticket_id' => 'required|exists:aduan,aduan_id',
                'technician_id' => 'required|exists:user,user_id',
                'type' => 'required|in:status,photo,part_order,estimation',
                'description' => 'required|string',
                'status' => 'nullable|string',
                'photo' => 'nullable|image|max:5120', // 5MB max
                'part_name' => 'nullable|string',
                'estimated_date' => 'nullable|date',
                'part_estimated_arrival' => 'nullable|date',
                'completed_date' => 'nullable|date',
                'cost' => 'nullable|numeric|max:9999999999.99', // Sesuai dengan decimal(12,2)
            ]);

            $data = [
                'ticket_id' => $request->ticket_id,
                'technician_id' => $request->technician_id,
                'type' => $request->type,
                'description' => $request->description,
                'status' => $request->status ?: null,
                'part_name' => $request->part_name ?: null,
                'estimated_date' => $request->estimated_date ?: null,
                'part_estimated_arrival' => $request->part_estimated_arrival ?: null,
                'completed_date' => $request->completed_date ?: null,
                'cost' => $request->cost && $request->cost > 0 ? $request->cost : null,
                'created_at' => now(),
            ];

            // Handle photo upload
            if ($request->hasFile('photo')) {
                $photo = $request->file('photo');
                $filename = time() . '_' . $photo->getClientOriginalName();
                
                // Simpan ke public/foto/ langsung
                $photo->move(public_path('foto'), $filename);
                $data['photo_path'] = $filename; // Hanya simpan nama file saja
            }

            $report = ProgressReport::create($data);

            // Update ticket status if provided
            if ($request->status) {
                \App\Models\Aduan::where('aduan_id', $request->ticket_id)
                    ->update([
                        'status' => $request->status,
                        'last_update' => now()
                    ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Progress report submitted successfully',
                'data' => $report
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error submitting progress report: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get progress reports for a ticket
     * @param mixed $ticketId The ticket ID
     * @return \Illuminate\Http\JsonResponse
     */
    public function getByTicket($ticketId)
    {
        try {
            $reports = ProgressReport::where('ticket_id', $ticketId)
                ->with(['technician'])
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function ($report) {
                    return [
                        'id' => $report->id,
                        'type' => $report->type,
                        'description' => $report->description,
                        'status' => $report->status,
                        'photo_path' => $report->photo_path, // Keep original for frontend compatibility
                        'photo_url' => $report->photo_path ? url('foto/' . $report->photo_path) : null,
                        'part_name' => $report->part_name,
                        'estimated_date' => $report->estimated_date,
                        'part_estimated_arrival' => $report->part_estimated_arrival,
                        'completed_date' => $report->completed_date,
                        'cost' => $report->cost,
                        'technician_id' => $report->technician_id,
                        'technician_name' => $report->technician->nama_lengkap ?? null,
                        'technician_nrp' => $report->technician->username ?? null,
                        'technician_role' => $report->technician->role ?? null,
                        'created_at' => $report->created_at,
                        'updated_at' => $report->updated_at,
                        'type_label' => $this->getTypeLabel($report->type),
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $reports
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching progress reports: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get type label
     * @param mixed $type The type string
     * @return string
     */
    private function getTypeLabel($type)
    {
        $labels = [
            'status' => 'Update Status',
            'photo' => 'Bukti Foto', 
            'part_order' => 'Order Part',
            'estimation' => 'Estimasi Waktu'
        ];

        return $labels[$type] ?? $type;
    }
}