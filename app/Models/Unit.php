<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Unit extends Model
{
    use HasFactory;

    protected $table = 'unit';
    protected $primaryKey = 'unit_id';
    public $timestamps = false;

    protected $fillable = [
        'nama_unit',
        'deskripsi',
    ];

    public function users()
    {
        return $this->hasMany(User::class, 'unit_id', 'unit_id');
    }
}
