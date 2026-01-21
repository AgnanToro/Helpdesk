<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            AdminSeeder::class,                  // 1. Create admin first
            SpecialistTeamSeeder::class,         // 2. Create teams
            UpdatedTechnicianSeeder::class,      // 3. Create technicians
            HelpdeskSeeder::class,               // 4. Last: Create units, categories, sample tickets
        ]);
    }
}
