<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SpecialistTeamSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $teams = [
            [
                'nama_team' => 'Hardware Team',
                'deskripsi' => 'Tim spesialis untuk menangani masalah hardware seperti komputer, printer, server, dan perangkat keras lainnya',
                'color' => '#EF4444', // Red
                'is_active' => true,
            ],
            [
                'nama_team' => 'Network Team', 
                'deskripsi' => 'Tim spesialis untuk menangani masalah jaringan seperti internet, WiFi, router, switch, dan konektivitas',
                'color' => '#3B82F6', // Blue
                'is_active' => true,
            ],
            [
                'nama_team' => 'Software Team',
                'deskripsi' => 'Tim spesialis untuk menangani masalah software seperti aplikasi, sistem operasi, dan program',
                'color' => '#10B981', // Green
                'is_active' => true,
            ],
            [
                'nama_team' => 'IT Support Team',
                'deskripsi' => 'Tim support umum untuk menangani masalah akun, password, akses, dan dukungan IT general',
                'color' => '#8B5CF6', // Purple
                'is_active' => true,
            ],
        ];

        foreach ($teams as $team) {
            DB::table('specialist_teams')->insert([
                'nama_team' => $team['nama_team'],
                'deskripsi' => $team['deskripsi'], 
                'color' => $team['color'],
                'is_active' => $team['is_active'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
