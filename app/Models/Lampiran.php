<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Lampiran extends Model
{
    use HasFactory;

    protected $table = 'lampiran';
    protected $primaryKey = 'lampiran_id';
    public $timestamps = false;

    protected $fillable = [
        'aduan_id',
        'file_name',
        'file_path',
        'uploaded_at',
    ];

    protected $casts = [
        'uploaded_at' => 'datetime',
    ];

    public function aduan()
    {
        return $this->belongsTo(Aduan::class, 'aduan_id', 'aduan_id');
    }
}
