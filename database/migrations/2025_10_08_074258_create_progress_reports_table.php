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
        Schema::create('progress_reports', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('ticket_id');
            $table->unsignedInteger('technician_id');
            $table->enum('type', ['status', 'photo', 'part_order', 'estimation']);
            $table->text('description');
            $table->string('status')->nullable();
            $table->string('photo_path')->nullable();
            $table->string('part_name')->nullable();
            $table->date('estimated_date')->nullable();
            $table->decimal('cost', 12, 2)->nullable();
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('ticket_id')->references('aduan_id')->on('aduan')->onDelete('cascade');
            $table->foreign('technician_id')->references('user_id')->on('user')->onDelete('cascade');
            
            // Indexes
            $table->index(['ticket_id', 'created_at']);
            $table->index('technician_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('progress_reports');
    }
};
