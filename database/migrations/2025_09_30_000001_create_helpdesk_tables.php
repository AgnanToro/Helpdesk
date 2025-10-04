<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('unit', function (Blueprint $table) {
            $table->increments('unit_id');
            $table->string('nama_unit', 100);
            $table->text('deskripsi')->nullable();
        });

        Schema::create('user', function (Blueprint $table) {
            $table->increments('user_id');
            $table->string('nip_nrp', 50)->nullable();
            $table->string('nama_lengkap', 100);
            $table->string('email', 100)->unique();
            $table->string('password', 255);
            $table->string('no_telp', 20)->nullable();
            $table->enum('role', ['admin', 'operator', 'pelapor']);
            $table->unsignedInteger('unit_id');
            $table->timestamps();
            $table->foreign('unit_id')->references('unit_id')->on('unit');
        });

        Schema::create('kategori', function (Blueprint $table) {
            $table->increments('kategori_id');
            $table->string('nama_kategori', 100);
            $table->text('deskripsi')->nullable();
        });

        Schema::create('aduan', function (Blueprint $table) {
            $table->increments('aduan_id');
            $table->unsignedInteger('user_id');
            $table->unsignedInteger('kategori_id');
            $table->string('judul', 150);
            $table->text('deskripsi')->nullable();
            $table->dateTime('tanggal_lapor');
            $table->enum('status', ['Baru', 'Diproses', 'Selesai', 'Ditolak']);
            $table->enum('prioritas', ['Rendah', 'Sedang', 'Tinggi']);
            $table->dateTime('last_update')->nullable();
            $table->foreign('user_id')->references('user_id')->on('user');
            $table->foreign('kategori_id')->references('kategori_id')->on('kategori');
        });

        Schema::create('lampiran', function (Blueprint $table) {
            $table->increments('lampiran_id');
            $table->unsignedInteger('aduan_id');
            $table->string('file_name', 255);
            $table->string('file_path', 255);
            $table->dateTime('uploaded_at');
            $table->foreign('aduan_id')->references('aduan_id')->on('aduan');
        });

        Schema::create('tindak_lanjut', function (Blueprint $table) {
            $table->increments('tindak_id');
            $table->unsignedInteger('aduan_id');
            $table->unsignedInteger('user_id');
            $table->text('deskripsi')->nullable();
            $table->timestamp('tanggal');
            $table->foreign('aduan_id')->references('aduan_id')->on('aduan');
            $table->foreign('user_id')->references('user_id')->on('user');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tindak_lanjut');
        Schema::dropIfExists('lampiran');
        Schema::dropIfExists('aduan');
        Schema::dropIfExists('kategori');
        Schema::dropIfExists('user');
        Schema::dropIfExists('unit');
    }
};
