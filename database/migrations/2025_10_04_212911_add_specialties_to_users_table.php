<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('user', function (Blueprint $table) {
            // Add specialties column for technicians
            $table->json('specialties')->nullable()->after('role');
            
            // Add is_online status for technicians
            $table->boolean('is_online')->default(false)->after('specialties');
            
            // Add max_concurrent_tickets for workload management
            $table->integer('max_concurrent_tickets')->default(5)->after('is_online');
        });

                // Update role enum to replace 'operator' with 'technician'
        DB::statement("ALTER TABLE user MODIFY COLUMN role ENUM('admin', 'technician', 'pelapor') NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('user', function (Blueprint $table) {
            $table->dropColumn(['specialties', 'is_online', 'max_concurrent_tickets']);
        });

        // Restore original role enum with 'operator'
        DB::statement("ALTER TABLE user MODIFY COLUMN role ENUM('admin', 'operator', 'pelapor') NOT NULL");
    }
};
