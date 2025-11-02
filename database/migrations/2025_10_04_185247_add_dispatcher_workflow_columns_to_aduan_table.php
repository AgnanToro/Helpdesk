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
        Schema::table('aduan', function (Blueprint $table) {
            // Add columns for dispatcher workflow
            $table->unsignedInteger('technician_id')->nullable()->after('kategori_id');
            $table->unsignedInteger('validated_by')->nullable()->after('technician_id');
            $table->unsignedInteger('assigned_by')->nullable()->after('validated_by');
            $table->text('admin_notes')->nullable()->after('deskripsi');
            $table->text('dispatch_notes')->nullable()->after('admin_notes');
            $table->text('priority_reason')->nullable()->after('prioritas');
            $table->boolean('is_validated')->default(false)->after('status');
            $table->dateTime('validated_at')->nullable()->after('is_validated');
            $table->dateTime('assigned_at')->nullable()->after('validated_at');
            
            // Update status enum to include new workflow statuses
            $table->dropColumn('status');
        });
        
        // Add new status enum with workflow statuses
        Schema::table('aduan', function (Blueprint $table) {
            $table->enum('status', [
                'New',            // New - submitted by user
                'Pending',        // Under admin validation
                'Rejected',       // Rejected by admin
                'Validated',      // Validated by admin
                'Assigned',       // Assigned to technician
                'In_Progress',    // In progress by technician  
                'Completed',      // Completed
                'Closed'          // Closed
            ])->default('New')->after('priority_reason');
        });

        // Add foreign key constraints
        Schema::table('aduan', function (Blueprint $table) {
            $table->foreign('technician_id')->references('user_id')->on('user')->onDelete('set null');
            $table->foreign('validated_by')->references('user_id')->on('user')->onDelete('set null');
            $table->foreign('assigned_by')->references('user_id')->on('user')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('aduan', function (Blueprint $table) {
            // Drop foreign keys first
            $table->dropForeign(['technician_id']);
            $table->dropForeign(['validated_by']);
            $table->dropForeign(['assigned_by']);
            
            // Drop added columns
            $table->dropColumn([
                'technician_id',
                'validated_by', 
                'assigned_by',
                'admin_notes',
                'dispatch_notes',
                'priority_reason',
                'is_validated',
                'validated_at',
                'assigned_at'
            ]);
            
            // Restore original status enum
            $table->dropColumn('status');
        });
        
        Schema::table('aduan', function (Blueprint $table) {
            $table->enum('status', ['New', 'In_Progress', 'Completed', 'Rejected'])->after('deskripsi');
        });
    }
};
