<?php

namespace App\Http\Controllers;

use App\Models\Election;
use Illuminate\Http\Request;

class StreamController extends Controller
{
    // Return live vote counts. If election_id is provided, return only that election.
    public function votes(Request $request)
    {
        $electionId = $request->query('election_id');

        $query = Election::with(['candidates']);
        if ($electionId) {
            $query = $query->where('id', $electionId);
        }

        $elections = $query->get();

        $payload = [];
        foreach ($elections as $election) {
            $candidates = [];
            $total = 0;
            foreach ($election->candidates as $candidate) {
                $count = $candidate->votes()->count();
                $candidates[] = [
                    'id' => $candidate->id,
                    'name' => $candidate->name,
                    'votes' => $count,
                ];
                $total += $count;
            }

            $payload[] = [
                'election_id' => $election->id,
                'title' => $election->title,
                'status' => $election->status,
                'total_votes' => $total,
                'candidates' => $candidates,
            ];
        }

        return response()->json(['elections' => $payload], 200);
    }

    // Server-Sent Events (SSE) stream for user verification events
    public function users(Request $request)
    {
        // simple token auth via query param for EventSource (development convenience)
        $token = $request->query('token');
        $user = null;
        if ($token) {
            try {
                $tokenModel = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
                if ($tokenModel) $user = $tokenModel->tokenable;
            } catch (\Exception $e) {
                $user = null;
            }
        }

        // restrict to admin/commission users
        if (!$user || !in_array($user->role, ['admin', 'election_commission', 'commission'])) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $lastId = intval($request->query('last_id', 0));

        $response = response()->stream(function () use (&$lastId) {
            // keep connection open for a short time
            set_time_limit(0);
            // send initial ping
            echo "retry: 2000\n\n";
            while (true) {
                $events = \DB::table('user_verification_events')
                    ->where('id', '>', $lastId)
                    ->orderBy('id', 'asc')
                    ->get();

                if ($events->count() > 0) {
                    foreach ($events as $ev) {
                        $data = json_encode($ev);
                        echo "data: {$data}\n\n";
                        $lastId = $ev->id;
                        // flush
                        @ob_flush();
                        @flush();
                    }
                }

                // heartbeat
                echo "event: ping\n";
                echo "data: {}\n\n";
                @ob_flush();
                @flush();

                // sleep briefly to avoid busy loop
                sleep(1);
            }
        }, 200, [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache',
            'Connection' => 'keep-alive',
        ]);

        return $response;
    }
}
