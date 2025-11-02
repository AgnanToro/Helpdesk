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
        // Pertama, ubah kolom enum untuk menampung nilai lama dan baru
        DB::statement("ALTER TABLE aduan MODIFY COLUMN prioritas ENUM('Rendah', 'Sedang', 'Tinggi', 'Low', 'Medium', 'High', 'Urgent') NOT NULL");
        
        // Kemudian update data
        DB::table('aduan')->where('prioritas', 'Rendah')->update(['prioritas' => 'Low']);
        DB::table('aduan')->where('prioritas', 'Sedang')->update(['prioritas' => 'Medium']);
        DB::table('aduan')->where('prioritas', 'Tinggi')->update(['prioritas' => 'High']);
        
        // Terakhir, ubah kolom enum hanya untuk nilai baru
        DB::statement("ALTER TABLE aduan MODIFY COLUMN prioritas ENUM('Low', 'Medium', 'High', 'Urgent') NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Update data kembali ke format lama
        DB::table('aduan')->where('prioritas', 'Low')->update(['prioritas' => 'Rendah']);
        DB::table('aduan')->where('prioritas', 'Medium')->update(['prioritas' => 'Sedang']);  
        DB::table('aduan')->where('prioritas', 'High')->update(['prioritas' => 'Tinggi']);
        DB::table('aduan')->where('prioritas', 'Urgent')->update(['prioritas' => 'Tinggi']);
        
        // Alter column enum kembali
        DB::statement("ALTER TABLE aduan MODIFY COLUMN prioritas ENUM('Rendah', 'Sedang', 'Tinggi') NOT NULL");
    }
};
