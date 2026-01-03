<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Election;
use App\Models\Candidate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AdminController extends Controller
{
    public function dashboard(Request $request)
    {
        $totalUsers = User::count();
        $totalElections = Election::count();
        $totalCandidates = Candidate::count();
        $totalVoters = User::where('role', 'voter')->count();

        return response()->json([
            'stats' => [
                'total_users' => $totalUsers,
                'total_elections' => $totalElections,
                'total_candidates' => $totalCandidates,
                'total_voters' => $totalVoters,
            ]
        ], 200);
    }

    public function getUsers()
    {
        $users = User::all();
        return response()->json([
            'users' => $users
        ], 200);
    }

    public function updateUser(Request $request)
    {
        $userId = $request->query('id');
        $user = User::find($userId);

        if (!$user) {
            return response()->json(['error' => 'User not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'nullable|string|max:255',
            'email' => 'nullable|string|email|unique:users,email,' . $userId,
            'role' => 'nullable|in:voter,admin,election_commission',
            'is_verified' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $user->update($request->all());
        return response()->json(['message' => 'User updated', 'user' => $user], 200);
    }

    public function deleteUser(Request $request)
    {
        $userId = $request->query('id');
        $user = User::find($userId);

        if (!$user) {
            return response()->json(['error' => 'User not found'], 404);
        }

        $user->delete();
        return response()->json(['message' => 'User deleted'], 200);
    }

    public function verifyUser(Request $request)
    {
        $userId = $request->query('id');
        $user = User::find($userId);

        if (!$user) {
            return response()->json(['error' => 'User not found'], 404);
        }

        $approved = $request->input('action') === 'approve' || $request->input('action') === 'approve';
        $user->is_verified = $approved;
        $user->save();

        // record event for live updates
        try {
            \App\Models\UserVerificationEvent::create([
                'user_id' => $user->id,
                'action' => $request->input('action') ?? ($approved ? 'approve' : 'reject'),
                'performed_by' => $request->user()->id ?? null,
                'payload' => $user->toArray(),
            ]);

            // update last event id in cache for stream readers
            $last = \DB::table('user_verification_events')->latest('id')->first();
            if ($last) {
                \Illuminate\Support\Facades\Cache::put('last_user_event_id', $last->id, 3600);
            }
        } catch (\Exception $e) {
            // don't fail verification if event logging fails
        }

        return response()->json(['message' => 'User verification updated', 'user' => $user], 200);
    }

    public function createElection(Request $request)
    {
        // Normalize camelCase from frontend to snake_case used by backend
        $input = $request->all();
        if (isset($input['startDate'])) {
            $input['start_date'] = $input['startDate'];
        }
        if (isset($input['endDate'])) {
            $input['end_date'] = $input['endDate'];
        }
        // Map frontend status alias 'upcoming' to backend 'draft'
        if (isset($input['status']) && $input['status'] === 'upcoming') {
            $input['status'] = 'draft';
        }

        // Convert empty strings to null for date fields
        if (isset($input['start_date']) && $input['start_date'] === '') {
            $input['start_date'] = null;
        }
        if (isset($input['end_date']) && $input['end_date'] === '') {
            $input['end_date'] = null;
        }

        $validator = Validator::make($input, [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after:start_date',
            'status' => 'nullable|in:draft,published,started,completed',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $election = Election::create([
            'title' => $input['title'],
            'description' => $input['description'] ?? null,
            'start_date' => $input['start_date'] ?? null,
            'end_date' => $input['end_date'] ?? null,
            'created_by' => $request->user()->id,
            'status' => $input['status'] ?? 'draft',
        ]);

        return response()->json([
            'message' => 'Election created',
            'election' => $election,
            'election_id' => $election->id
        ], 201);
    }

    public function getElections()
    {
        $elections = Election::with('candidates')->get();
        return response()->json([
            'elections' => $elections
        ], 200);
    }

    public function updateElection(Request $request)
    {
        $electionId = $request->query('id');
        $election = Election::find($electionId);

        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after:start_date',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $election->update($request->all());
        return response()->json(['message' => 'Election updated', 'election' => $election], 200);
    }

    public function deleteElection(Request $request)
    {
        $electionId = $request->query('id');
        $election = Election::find($electionId);

        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        $election->delete();
        return response()->json(['message' => 'Election deleted'], 200);
    }

    public function updateElectionStatus(Request $request)
    {
        $electionId = $request->query('id');
        $election = Election::find($electionId);

        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:draft,published,started,completed',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $election->status = $request->status;
        $election->save();

        return response()->json(['message' => 'Election status updated', 'election' => $election], 200);
    }

    public function createCandidate(Request $request)
    {
        // Accept frontend fields 'party' -> symbol and 'manifesto' -> description
        $input = $request->all();
        if (isset($input['party'])) {
            $input['symbol'] = $input['party'];
        }
        if (isset($input['manifesto'])) {
            $input['description'] = $input['manifesto'];
        }

        $validator = Validator::make($input, [
            'name' => 'required|string|max:255',
            'symbol' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'election_id' => 'required|exists:elections,id',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $candidate = Candidate::create([
            'name' => $input['name'],
            'symbol' => $input['symbol'] ?? null,
            'description' => $input['description'] ?? null,
            'election_id' => $input['election_id'],
            'is_verified' => false,
        ]);

        return response()->json(['message' => 'Candidate created', 'candidate' => $candidate], 201);
    }

    public function getCandidates(Request $request)
    {
        $electionId = $request->query('election_id');
        $query = Candidate::query();

        if ($electionId) {
            $query->where('election_id', $electionId);
        }

        $candidates = $query->get();
        return response()->json($candidates, 200);
    }

    public function updateCandidate(Request $request)
    {
        $candidateId = $request->query('id');
        $candidate = Candidate::find($candidateId);

        if (!$candidate) {
            return response()->json(['error' => 'Candidate not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'nullable|string|max:255',
            'symbol' => 'nullable|string|max:255',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $candidate->update($request->all());
        return response()->json(['message' => 'Candidate updated', 'candidate' => $candidate], 200);
    }

    public function deleteCandidate(Request $request)
    {
        $candidateId = $request->query('id');
        $candidate = Candidate::find($candidateId);

        if (!$candidate) {
            return response()->json(['error' => 'Candidate not found'], 404);
        }

        $candidate->delete();
        return response()->json(['message' => 'Candidate deleted'], 200);
    }
}
