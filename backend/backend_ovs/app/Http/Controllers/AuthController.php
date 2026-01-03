<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        // Normalize full_name to name if provided
        $input = $request->all();
        // normalize CNIC: remove non-digit characters so validation expects 13 digits
        if (isset($input['cnic'])) {
            $input['cnic'] = preg_replace('/\D/', '', $input['cnic']);
        }
        if (isset($input['full_name']) && !isset($input['name'])) {
            $input['name'] = $input['full_name'];
        }

        // allow same CNIC across different roles by validating uniqueness per role
        $roleForValidation = $input['role'] ?? 'voter';
        $validator = Validator::make($input, [
            'name' => 'required|string|max:255',
            'cnic' => [
                'required',
                'digits:13',
                Rule::unique('users')->where(function ($query) use ($roleForValidation) {
                    return $query->where('role', $roleForValidation);
                }),
            ],
            'email' => 'required|string|email|unique:users',
            'password' => 'required|string|min:6',
            'role' => 'nullable|in:voter,admin,election_commission',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        // Determine role and whether this should be auto-verified
        $role = $input['role'] ?? 'voter';

        // check existing users with this role
        $existingCount = User::where('role', $role)->count();

        $shouldBeVerified = false;
        // auto-verify first admin and first commission registrar only
        if ($role === 'admin' && $existingCount === 0) {
            $shouldBeVerified = true;
        }
        if ($role === 'election_commission' && $existingCount === 0) {
            $shouldBeVerified = true;
        }

        $user = User::create([
            'name' => $input['name'],
            // store sanitized CNIC (13 digits)
            'cnic' => $input['cnic'],
            'email' => $input['email'],
            'password' => Hash::make($input['password']),
            'role' => $role,
            'is_verified' => $shouldBeVerified,
        ]);

        return response()->json([
            'message' => 'User registered successfully',
            'user' => $user,
        ], 201);
    }

    public function login(Request $request)
    {
        // sanitize incoming CNIC for login as well
        $loginData = $request->all();
        if (isset($loginData['cnic'])) {
            $loginData['cnic'] = preg_replace('/\D/', '', $loginData['cnic']);
        }

        $validator = Validator::make($loginData, [
            'cnic' => 'required|digits:13',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $user = User::where('cnic', $loginData['cnic'])->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        // Allow voters to login freely, but restrict admin and commission to specific users
        $allowedAdminCnic = '3450237637613';
        $allowedCommissionCnic = '3450237637612';
        
        if ($user->role === 'admin' && $user->cnic !== $allowedAdminCnic) {
            return response()->json(['error' => 'Access denied. Only the authorized admin can login.'], 403);
        }
        
        if ($user->role === 'election_commission' && $user->cnic !== $allowedCommissionCnic) {
            return response()->json(['error' => 'Access denied. Only the authorized commission member can login.'], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
        ], 200);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out successfully'], 200);
    }

    // Simple password reset endpoint (development/demo). Accepts CNIC and new_password.
    public function resetPassword(Request $request)
    {
        $data = $request->all();
        if (isset($data['cnic'])) {
            $data['cnic'] = preg_replace('/\D/', '', $data['cnic']);
        }

        $validator = Validator::make($data, [
            'cnic' => 'required|digits:13',
            'new_password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        $user = User::where('cnic', $data['cnic'])->first();
        if (!$user) {
            return response()->json(['error' => 'User not found'], 404);
        }

        $user->password = Hash::make($data['new_password']);
        $user->save();

        return response()->json(['message' => 'Password reset successfully'], 200);
    }

    public function user(Request $request)
    {
        return response()->json($request->user(), 200);
    }
}
