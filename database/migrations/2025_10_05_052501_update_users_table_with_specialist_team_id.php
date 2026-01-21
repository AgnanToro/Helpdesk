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
            // Drop the old specialties JSON column
            $table->dropColumn('specialties');
            
            // Add specialist_team_id foreign key
            $table->foreignId('specialist_team_id')
                  ->nullable()
                  ->after('role')
                  ->constrained('specialist_teams', 'team_id')
                  ->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('user', function (Blueprint $table) {
            $table->dropForeign(['specialist_team_id']);
            $table->dropColumn('specialist_team_id');
            
            // Restore specialties JSON column
            $table->json('specialties')->nullable()->after('role');
        });
    }
};
