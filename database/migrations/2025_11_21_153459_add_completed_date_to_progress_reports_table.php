<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
  public function up()
{
    Schema::table('progress_reports', function (Blueprint $table) {
        $table->dateTime('completed_date')->nullable();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down()
{
    Schema::table('progress_reports', function (Blueprint $table) {
        $table->dropColumn('completed_date');
    });
}
};
