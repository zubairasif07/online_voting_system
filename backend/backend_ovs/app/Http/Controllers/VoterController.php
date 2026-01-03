<?php

namespace App\Http\Controllers;

use App\Models\Election;
use App\Models\Candidate;
use App\Models\Vote;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class VoterController extends Controller
{
    public function dashboard(Request $request)
    {
        $userId = $request->user()->id;
        $activeElections = Election::where('status', 'started')->get();
        $userVotes = Vote::where('voter_id', $userId)->get();

        return response()->json([
            'active_elections' => $activeElections,
            'user_votes' => $userVotes,
        ], 200);
    }

    public function getCandidates(Request $request)
    {
        $electionId = $request->query('election_id');

        if (!$electionId) {
            return response()->json(['error' => 'election_id is required'], 400);
        }

        $candidates = Candidate::where('election_id', $electionId)
            ->where('is_verified', true)
            ->get();

        return response()->json($candidates, 200);
    }

    public function castVote(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'election_id' => 'required|exists:elections,id',
            'candidate_id' => 'required|exists:candidates,id',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $userId = $request->user()->id;
        $electionId = $request->election_id;
        $candidateId = $request->candidate_id;

        // Check if user already voted in this election
        $existingVote = Vote::where('voter_id', $userId)
            ->where('election_id', $electionId)
            ->first();

        if ($existingVote) {
            return response()->json(['error' => 'You have already voted in this election'], 400);
        }

        // Check if election is active
        $election = Election::find($electionId);
        if ($election->status !== 'started') {
            return response()->json(['error' => 'Election is not active'], 400);
        }

        // Check if candidate belongs to this election
        $candidate = Candidate::find($candidateId);
        if ($candidate->election_id !== $electionId) {
            return response()->json(['error' => 'Candidate does not belong to this election'], 400);
        }

        $vote = Vote::create([
            'election_id' => $electionId,
            'voter_id' => $userId,
            'candidate_id' => $candidateId,
        ]);

        return response()->json(['message' => 'Vote cast successfully', 'vote' => $vote], 201);
    }

    public function getResults(Request $request)
    {
        $electionId = $request->query('election_id');

        if ($electionId) {
            $election = Election::with('candidates')->find($electionId);

            if (!$election) {
                return response()->json(['error' => 'Election not found'], 404);
            }

            $results = [];
            foreach ($election->candidates as $candidate) {
                $voteCount = Vote::where('candidate_id', $candidate->id)->count();
                $results[] = [
                    'candidate_id' => $candidate->id,
                    'candidate_name' => $candidate->name,
                    'votes' => $voteCount,
                ];
            }

            return response()->json([
                'election' => $election,
                'results' => $results,
            ], 200);
        }

        $elections = Election::with('candidates')->where('status', 'completed')->get();
        $allResults = [];

        foreach ($elections as $election) {
            $results = [];
            foreach ($election->candidates as $candidate) {
                $voteCount = Vote::where('candidate_id', $candidate->id)->count();
                $results[] = [
                    'candidate_id' => $candidate->id,
                    'candidate_name' => $candidate->name,
                    'votes' => $voteCount,
                ];
            }
            
            $allResults[] = [
                'election' => $election,
                'results' => $results,
            ];
        }

        return response()->json($allResults, 200);
    }

    public function getVoteStatus(Request $request)
    {
        $electionId = $request->query('election_id');
        $userId = $request->user()->id;

        $vote = Vote::where('voter_id', $userId)
            ->where('election_id', $electionId)
            ->first();

        return response()->json([
            'has_voted' => $vote !== null,
            'vote' => $vote,
        ], 200);
    }
}
