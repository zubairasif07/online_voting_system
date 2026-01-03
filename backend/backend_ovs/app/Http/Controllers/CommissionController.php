<?php

namespace App\Http\Controllers;

use App\Models\Election;
use App\Models\Candidate;
use App\Models\Vote;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CommissionController extends Controller
{
    public function dashboard(Request $request)
    {
        $elections = Election::with(['candidates', 'votes'])->get();
        $pendingVerifications = Candidate::where('is_verified', false)->count();

        return response()->json([
            'elections' => $elections,
            'pending_verifications' => $pendingVerifications,
        ], 200);
    }

    public function verifyCandidate(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'candidateId' => 'required|exists:candidates,id',
            'action' => 'required|in:approve,reject',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $candidate = Candidate::find($request->candidateId);
        $candidate->is_verified = $request->action === 'approve';
        $candidate->verified_by = $request->user()->id;
        $candidate->save();

        return response()->json(['message' => 'Candidate verified', 'candidate' => $candidate], 200);
    }

    public function manageResults(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'electionId' => 'required|exists:elections,id',
            'action' => 'required|in:finalize,reopen',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $election = Election::find($request->electionId);
        
        if ($request->action === 'finalize') {
            $election->status = 'completed';
        } else {
            $election->status = 'started';
        }
        
        $election->save();

        return response()->json(['message' => 'Results managed', 'election' => $election], 200);
    }

    public function takeoverElection(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'electionId' => 'required|exists:elections,id',
            'newStatus' => 'required|in:draft,published,started,completed',
            'reason' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $election = Election::find($request->electionId);
        $election->status = $request->newStatus;
        $election->save();

        return response()->json(['message' => 'Election status changed', 'election' => $election], 200);
    }

    public function getElectionDetails(Request $request)
    {
        $electionId = $request->query('id');
        $election = Election::with(['candidates.votes', 'votes'])->find($electionId);

        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        // Calculate vote counts
        $results = [];
        foreach ($election->candidates as $candidate) {
            $results[] = [
                'candidate_id' => $candidate->id,
                'candidate_name' => $candidate->name,
                'votes' => $candidate->votes->count(),
            ];
        }

        return response()->json([
            'election' => $election,
            'results' => $results,
        ], 200);
    }

    // Download a CSV report of results for a published election
    public function downloadResults(Request $request)
    {
        $electionId = $request->query('election_id');
        $election = Election::with('candidates.votes')->find($electionId);

        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        if ($election->status !== 'completed' && !$election->is_results_published) {
            return response()->json(['error' => 'Results are not published'], 403);
        }

        $filename = sprintf('results_election_%d_%s.csv', $election->id, date('Ymd'));

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($election) {
            $out = fopen('php://output', 'w');
            // Header
            fputcsv($out, ['Election ID', 'Election Title', 'Candidate ID', 'Candidate Name', 'Votes']);

            foreach ($election->candidates as $candidate) {
                $count = $candidate->votes()->count();
                fputcsv($out, [$election->id, $election->title, $candidate->id, $candidate->name, $count]);
            }

            fclose($out);
        };

        return response()->stream($callback, 200, $headers);
    }
}
