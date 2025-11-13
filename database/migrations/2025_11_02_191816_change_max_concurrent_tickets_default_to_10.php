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
        // Change default value of max_concurrent_tickets from 5 to 10
        DB::statement('ALTER TABLE user MODIFY COLUMN max_concurrent_tickets INT DEFAULT 10');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert back to default 5
        DB::statement('ALTER TABLE user MODIFY COLUMN max_concurrent_tickets INT DEFAULT 5');
    }
};
