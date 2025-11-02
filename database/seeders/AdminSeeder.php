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
            [
                'nip_nrp' => '11111111',
                'nama_lengkap' => 'KOMPOL Joko Widodo',
                'email' => 'admin2@polda.go.id',
                'password' => Hash::make('password'),
                'no_telp' => '081111111111',
                'role' => 'admin',
                'unit_id' => $itUnit->unit_id,
                'specialist_team_id' => null,
                'is_online' => true,
                'max_concurrent_tickets' => null,
            ],
        ];

        foreach ($admins as $admin) {
            User::create($admin);
        }
    }
}