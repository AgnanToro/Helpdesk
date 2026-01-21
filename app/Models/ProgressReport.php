<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProgressReport extends Model
{
    use HasFactory;

    protected $table = 'progress_reports';
    
    protected $fillable = [
        'ticket_id',
        'technician_id',
        'type',
        'description',
        'status',
        'photo_path',
        'part_name',
        'estimated_date',
        'part_estimated_arrival',
        'completed_date',
        'cost',
    ];

    protected $casts = [
        'estimated_date' => 'date',
        'part_estimated_arrival' => 'date',
        'completed_date' => 'date',
        'cost' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function ticket()
    {
        return $this->belongsTo(Aduan::class, 'ticket_id', 'aduan_id');
    }

    public function technician()
    {
        return $this->belongsTo(User::class, 'technician_id', 'user_id');
    }
}