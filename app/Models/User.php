<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'user';
    protected $primaryKey = 'user_id';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'nip_nrp',
        'nama_lengkap',
        'email',
        'password',
        'no_telp',
        'role',
        'unit_id',
        'created_at',
        'updated_at',
        'specialist_team_id',
        'is_online',
        'max_concurrent_tickets',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'is_online' => 'boolean',
        ];
    }

    // Relationships
    public function unit()
    {
        return $this->belongsTo(Unit::class, 'unit_id', 'unit_id');
    }

    public function aduans()
    {
        return $this->hasMany(Aduan::class, 'user_id', 'user_id');
    }

    public function tindakLanjuts()
    {
        return $this->hasMany(TindakLanjut::class, 'user_id', 'user_id');
    }

    public function assignedAduans()
    {
        return $this->hasMany(Aduan::class, 'technician_id', 'user_id');
    }

    public function validatedAduans()
    {
        return $this->hasMany(Aduan::class, 'validated_by', 'user_id');
    }

    public function dispatchedAduans()
    {
        return $this->hasMany(Aduan::class, 'assigned_by', 'user_id');
    }

    public function specialistTeam()
    {
        return $this->belongsTo(SpecialistTeam::class, 'specialist_team_id', 'team_id');
    }

    // Scopes
    public function scopeByRole($query, $role)
    {
        return $query->where('role', $role);
    }

    public function scopeByUnit($query, $unitId)
    {
        return $query->where('unit_id', $unitId);
    }

    public function scopeTechnicians($query)
    {
        return $query->where('role', 'technician')->whereNotNull('specialist_team_id');
    }

    public function scopeOnline($query)
    {
        return $query->where('is_online', true);
    }

    public function scopeAvailable($query)
    {
        return $query->technicians()
                    ->online()
                    ->whereRaw('(SELECT COUNT(*) FROM aduan WHERE technician_id = user.user_id AND status IN ("Assigned", "In_Progress")) < max_concurrent_tickets');
    }

    // Technician specific methods
    public function hasSpecialty(string $teamName): bool
    {
        return $this->specialistTeam && $this->specialistTeam->nama_team === $teamName;
    }

    public function getCurrentTicketCount()
    {
        return $this->assignedAduans()
                   ->whereIn('status', ['Assigned', 'In_Progress'])
                   ->count();
    }

    public function isAvailableForNewTicket()
    {
        return $this->role === 'technician' 
               && $this->specialist_team_id !== null
               && $this->is_online 
               && $this->getCurrentTicketCount() < $this->max_concurrent_tickets;
    }

    public function getWorkloadPercentage()
    {
        if ($this->max_concurrent_tickets == 0) return 0;
        return ($this->getCurrentTicketCount() / $this->max_concurrent_tickets) * 100;
    }
}
