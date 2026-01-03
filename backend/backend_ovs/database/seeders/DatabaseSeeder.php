<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Election;
use App\Models\Candidate;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        // Create admin user
        User::create([
            'name' => 'Admin User',
            'cnic' => '12345-6789012-3',
            'email' => 'admin@voting.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'is_verified' => true,
        ]);

        // Create election commission user
        User::create([
            'name' => 'Commission Officer',
            'cnic' => '98765-4321098-7',
            'email' => 'commission@voting.com',
            'password' => Hash::make('password123'),
            'role' => 'election_commission',
            'is_verified' => true,
        ]);

        // Create sample voters
        for ($i = 1; $i <= 5; $i++) {
            User::create([
                'name' => "Voter $i",
                'cnic' => sprintf('%05d-1234567-%d', $i, $i),
                'email' => "voter$i@voting.com",
                'password' => Hash::make('password123'),
                'role' => 'voter',
                'is_verified' => true,
            ]);
        }

        // Create a sample election
        $election = Election::create([
            'title' => 'Presidential Election 2025',
            'description' => 'Annual presidential election',
            'status' => 'draft',
            'created_by' => 1,
            'start_date' => now()->addDays(1),
            'end_date' => now()->addDays(8),
        ]);

        // Create candidates for the election
        Candidate::create([
            'name' => 'Candidate A',
            'symbol' => 'Lion',
            'description' => 'Candidate A Description',
            'election_id' => $election->id,
            'is_verified' => false,
        ]);

        Candidate::create([
            'name' => 'Candidate B',
            'symbol' => 'Tiger',
            'description' => 'Candidate B Description',
            'election_id' => $election->id,
            'is_verified' => false,
        ]);

        Candidate::create([
            'name' => 'Candidate C',
            'symbol' => 'Eagle',
            'description' => 'Candidate C Description',
            'election_id' => $election->id,
            'is_verified' => false,
        ]);
    }
}
