<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Unit;
use App\Models\SpecialistTeam;
use Illuminate\Support\Facades\Hash;

class UpdatedTechnicianSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get the IT Unit
        $itUnit = Unit::first();
        
        // Get specialist teams
        $hardwareTeam = SpecialistTeam::where('nama_team', 'Hardware Team')->first();
        $networkTeam = SpecialistTeam::where('nama_team', 'Network Team')->first();
        $softwareTeam = SpecialistTeam::where('nama_team', 'Software Team')->first();
        $itSupportTeam = SpecialistTeam::where('nama_team', 'IT Support Team')->first();

        $technicians = [
            [
                'nip_nrp' => '99887766',
                'nama_lengkap' => 'Ahmad Rizki',
                'email' => 'ahmad.hardware@helpdesk.com',
                'password' => Hash::make('password'),
                'no_telp' => '08111111001',
                'role' => 'technician',
                'unit_id' => $itUnit->unit_id,
                'specialist_team_id' => $hardwareTeam->team_id,
                'is_online' => true,
                'max_concurrent_tickets' => 10,
            ],
            [
                'nip_nrp' => '88776655',
                'nama_lengkap' => 'Budi Santoso',
                'email' => 'budi.network@helpdesk.com',
                'password' => Hash::make('password'),
                'no_telp' => '08111111002',
                'role' => 'technician',
                'unit_id' => $itUnit->unit_id,
                'specialist_team_id' => $networkTeam->team_id,
                'is_online' => true,
                'max_concurrent_tickets' => 10,
            ],
            [
                'nip_nrp' => '77665544',
                'nama_lengkap' => 'Citra Dewi',
                'email' => 'citra.software@helpdesk.com',
                'password' => Hash::make('password'),
                'no_telp' => '08111111003',
                'role' => 'technician',
                'unit_id' => $itUnit->unit_id,
                'specialist_team_id' => $softwareTeam->team_id,
                'is_online' => true,
                'max_concurrent_tickets' => 10,
            ],
            [
                'nip_nrp' => '66554433',
                'nama_lengkap' => 'Dani Pratama',
                'email' => 'dani.itsupport@helpdesk.com', 
                'password' => Hash::make('password'),
                'no_telp' => '08111111004',
                'role' => 'technician',
                'unit_id' => $itUnit->unit_id,
                'specialist_team_id' => $itSupportTeam->team_id,
                'is_online' => true,
                'max_concurrent_tickets' => 10,
            ],
            [
                'nip_nrp' => '55443322',
                'nama_lengkap' => 'Eka Sari',
                'email' => 'eka.hardware@helpdesk.com',
                'password' => Hash::make('password'),
                'no_telp' => '08111111005',
                'role' => 'technician',
                'unit_id' => $itUnit->unit_id,
                'specialist_team_id' => $hardwareTeam->team_id,
                'is_online' => true,
                'max_concurrent_tickets' => 10,
            ],
            [
                'nip_nrp' => '44332211',
                'nama_lengkap' => 'Fajar Nugroho',
                'email' => 'fajar.network@helpdesk.com',
                'password' => Hash::make('password'),
                'no_telp' => '08111111006',
                'role' => 'technician',
                'unit_id' => $itUnit->unit_id,
                'specialist_team_id' => $networkTeam->team_id,
                'is_online' => true,
                'max_concurrent_tickets' => 10,
            ],
        ];

        foreach ($technicians as $technician) {
            User::create($technician);
        }
    }
}