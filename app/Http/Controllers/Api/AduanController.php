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
        $query = Aduan::with(['user.unit', 'kategori']);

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
                    'status' => strtolower($aduan->status),
                    'submittedBy' => $aduan->user->nama_lengkap ?? null,
                    'unit' => $aduan->user->unit->nama_unit ?? null,
                    'contactInfo' => $aduan->user->no_telp ?? null,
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
        $request->validate([
            'user_id' => 'required|exists:user,user_id',
            'kategori_id' => 'required|exists:kategori,kategori_id',
            'judul' => 'required|string|max:150',
            'deskripsi' => 'nullable|string',
            'prioritas' => 'required|in:Rendah,Sedang,Tinggi',
        ]);

        $aduan = Aduan::create([
            'user_id' => $request->user_id,
            'kategori_id' => $request->kategori_id,
            'judul' => $request->judul,
            'deskripsi' => $request->deskripsi,
            'tanggal_lapor' => Carbon::now(),
            'status' => 'Baru',
            'prioritas' => $request->prioritas,
            'last_update' => Carbon::now(),
        ]);

        $aduan->load(['user.unit', 'kategori']);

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
                'createdAt' => $aduan->tanggal_lapor,
                'updatedAt' => $aduan->last_update,
            ],
            'message' => 'Aduan created successfully'
        ], 201);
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
                'createdAt' => $aduan->tanggal_lapor,
                'updatedAt' => $aduan->last_update,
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
}
