<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Unit;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create Units first if not exists
        $units = [
            ['nama_unit' => 'TIK', 'deskripsi' => 'Teknologi Informasi dan Komunikasi'],
            ['nama_unit' => 'Reskrim', 'deskripsi' => 'Reserse Kriminal'],
            ['nama_unit' => 'Administrasi', 'deskripsi' => 'Bagian Administrasi'],
            ['nama_unit' => 'IT Support', 'deskripsi' => 'IT Support dan Maintenance'],
        ];

        foreach ($units as $unitData) {
            Unit::firstOrCreate(
                ['nama_unit' => $unitData['nama_unit']], 
                $unitData
            );
        }
        
        // Get the IT Unit (TIK)
        $itUnit = Unit::where('nama_unit', 'TIK')->first();
        
        $admins = [
            [
                'nip_nrp' => '87654321',
                'nama_lengkap' => 'AKBP Siti Rahayu',
                'email' => 'admin@polda.go.id',
                'password' => Hash::make('password'),
                'no_telp' => '081123456789',
                'role' => 'admin',
                'unit_id' => $itUnit->unit_id,
                'specialist_team_id' => null, // Admin tidak memiliki specialist team
                'is_online' => true,
                'max_concurrent_tickets' => null,
            ],
        ];

        foreach ($admins as $admin) {
            User::create($admin);
        }
    }
}