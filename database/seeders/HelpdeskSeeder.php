<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Unit;
use App\Models\User;
use App\Models\Kategori;
use App\Models\Aduan;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class HelpdeskSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create Units
        $units = [
            ['nama_unit' => 'TIK', 'deskripsi' => 'Teknologi Informasi dan Komunikasi'],
            ['nama_unit' => 'Reskrim', 'deskripsi' => 'Reserse Kriminal'],
            ['nama_unit' => 'Administrasi', 'deskripsi' => 'Bagian Administrasi'],
            ['nama_unit' => 'IT Support', 'deskripsi' => 'IT Support dan Maintenance'],
        ];

        foreach ($units as $unit) {
            Unit::create($unit);
        }

        // Create Kategoris
        $kategoris = [
            ['nama_kategori' => 'Hardware', 'deskripsi' => 'Masalah perangkat keras'],
            ['nama_kategori' => 'Software', 'deskripsi' => 'Masalah perangkat lunak'],
            ['nama_kategori' => 'Network', 'deskripsi' => 'Masalah jaringan dan konektivitas'],
            ['nama_kategori' => 'Printer', 'deskripsi' => 'Masalah printer dan percetakan'],
            ['nama_kategori' => 'Email', 'deskripsi' => 'Masalah email dan komunikasi'],
        ];

        foreach ($kategoris as $kategori) {
            Kategori::create($kategori);
        }

        // Create Users
        $users = [
            [
                'nip_nrp' => '87654321',
                'nama_lengkap' => 'AKBP Siti Rahayu',
                'email' => 'admin@polda.go.id',
                'password' => Hash::make('password'),
                'no_telp' => '0811-2345-6789',
                'role' => 'admin',
                'unit_id' => 1, // TIK
            ],
            [
                'nip_nrp' => '11223344',
                'nama_lengkap' => 'Bripka Dwi',
                'email' => 'operator@polda.go.id',
                'password' => Hash::make('password'),
                'no_telp' => '0812-3456-7890',
                'role' => 'operator',
                'unit_id' => 4, // IT Support
            ],
            [
                'nip_nrp' => '12345678',
                'nama_lengkap' => 'AKP Budi Santoso',
                'email' => 'user@polda.go.id',
                'password' => Hash::make('password'),
                'no_telp' => '0813-4567-8901',
                'role' => 'pelapor',
                'unit_id' => 2, // Reskrim
            ],
            [
                'nip_nrp' => '55667788',
                'nama_lengkap' => 'Brigadir Sari Dewi',
                'email' => 'sari@polda.go.id',
                'password' => Hash::make('password'),
                'no_telp' => '0814-5678-9012',
                'role' => 'pelapor',
                'unit_id' => 3, // Administrasi
            ],
        ];

        foreach ($users as $user) {
            User::create($user);
        }

        // Create Sample Aduans
        $aduans = [
            [
                'user_id' => 3, // AKP Budi Santoso
                'kategori_id' => 3, // Network
                'judul' => 'Koneksi Internet Lambat di Ruang Reskrim',
                'deskripsi' => 'Koneksi internet sangat lambat sejak kemarin, mengganggu proses input data kasus',
                'tanggal_lapor' => Carbon::now()->subDays(2),
                'status' => 'Diproses',
                'prioritas' => 'Tinggi',
                'last_update' => Carbon::now()->subDays(1),
            ],
            [
                'user_id' => 4, // Brigadir Sari Dewi
                'kategori_id' => 4, // Printer
                'judul' => 'Printer Canon di Ruang Admin Rusak',
                'deskripsi' => 'Printer tidak bisa mencetak dokumen, indikator error menyala merah',
                'tanggal_lapor' => Carbon::now()->subDays(1),
                'status' => 'Baru',
                'prioritas' => 'Sedang',
                'last_update' => Carbon::now()->subDays(1),
            ],
            [
                'user_id' => 3, // AKP Budi Santoso
                'kategori_id' => 2, // Software
                'judul' => 'Aplikasi SIAK Error saat Login',
                'deskripsi' => 'Tidak bisa login ke aplikasi SIAK, muncul pesan error "Database connection failed"',
                'tanggal_lapor' => Carbon::now()->subHours(6),
                'status' => 'Baru',
                'prioritas' => 'Tinggi',
                'last_update' => Carbon::now()->subHours(6),
            ],
        ];

        foreach ($aduans as $aduan) {
            Aduan::create($aduan);
        }
    }
}
