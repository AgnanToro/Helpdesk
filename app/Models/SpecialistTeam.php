<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SpecialistTeam extends Model
{
    protected $table = 'specialist_teams';
    protected $primaryKey = 'team_id';

    protected $fillable = [
        'nama_team',
        'deskripsi',
        'color',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    // Relationships
    public function technicians(): HasMany
    {
        return $this->hasMany(User::class, 'specialist_team_id', 'team_id');
    }

    public function activeTechnicians(): HasMany
    {
        return $this->technicians()->where('role', 'technician');
    }

    public function onlineTechnicians(): HasMany
    {
        return $this->activeTechnicians()->where('is_online', true);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    // Helper methods
    public function getAvailableTechniciansCount(): int
    {
        return $this->technicians()
                   ->where('role', 'technician')
                   ->where('is_online', true)
                   ->whereRaw('(SELECT COUNT(*) FROM aduan WHERE technician_id = user.user_id AND status IN ("Assigned", "In_Progress")) < max_concurrent_tickets')
                   ->count();
    }

    public function getTotalWorkload(): int
    {
        return $this->technicians()
                   ->where('role', 'technician')
                   ->sum(\DB::raw('(SELECT COUNT(*) FROM aduan WHERE technician_id = user.user_id AND status IN ("Assigned", "In_Progress"))'));
    }
}
