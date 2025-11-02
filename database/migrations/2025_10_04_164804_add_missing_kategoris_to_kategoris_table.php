<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Menambah data kategori yang kurang
        DB::table('kategori')->insert([
            [
                'nama_kategori' => 'Server',
                'deskripsi' => 'Masalah terkait server dan infrastruktur server',
            ],
            [
                'nama_kategori' => 'Database',
                'deskripsi' => 'Masalah terkait database dan query',
            ],
            [
                'nama_kategori' => 'Security',
                'deskripsi' => 'Masalah terkait keamanan sistem',
            ],
            [
                'nama_kategori' => 'Other',
                'deskripsi' => 'Masalah lainnya yang tidak termasuk kategori diatas',
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Menghapus kategori yang ditambahkan
        DB::table('kategori')->whereIn('nama_kategori', [
            'Server', 'Database', 'Security', 'Other'
        ])->delete();
    }
};
