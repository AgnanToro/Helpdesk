<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Aduan extends Model
{
    use HasFactory;

    protected $table = 'aduan';
    protected $primaryKey = 'aduan_id';
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'kategori_id',
        'judul',
        'deskripsi',
        'tanggal_lapor',
        'status',
        'prioritas',
        'last_update',
    ];

    protected $casts = [
        'tanggal_lapor' => 'datetime',
        'last_update' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    public function kategori()
    {
        return $this->belongsTo(Kategori::class, 'kategori_id', 'kategori_id');
    }

    public function lampirans()
    {
        return $this->hasMany(Lampiran::class, 'aduan_id', 'aduan_id');
    }

    public function tindakLanjuts()
    {
        return $this->hasMany(TindakLanjut::class, 'aduan_id', 'aduan_id');
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    public function scopeByPrioritas($query, $prioritas)
    {
        return $query->where('prioritas', $prioritas);
    }
}
