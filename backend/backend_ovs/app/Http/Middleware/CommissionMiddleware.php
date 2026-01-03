<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CommissionMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Illuminate\Http\Response|\Illuminate\Http\RedirectResponse)  $next
     * @return \Illuminate\Http\Response|\Illuminate\Http\RedirectResponse
     */
    public function handle(Request $request, Closure $next)
    {
        if (!$request->user() || $request->user()->role !== 'election_commission') {
            return response()->json(['error' => 'Unauthorized. Election Commission access required.'], 403);
        }

        return $next($request);
    }
}
