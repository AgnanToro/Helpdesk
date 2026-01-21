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
        // Change default value of is_online to true for new users
        DB::statement('ALTER TABLE user MODIFY COLUMN is_online BOOLEAN DEFAULT TRUE');
        
        // Optional: Set all existing technicians to online
        // DB::table('user')->where('role', 'technician')->update(['is_online' => true]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert back to default false
        DB::statement('ALTER TABLE user MODIFY COLUMN is_online BOOLEAN DEFAULT FALSE');
    }
};
