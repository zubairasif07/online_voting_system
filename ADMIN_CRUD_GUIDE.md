# Admin CRUD Operations - Configuration Complete

## Database Setup
✅ Fresh migrations completed
✅ All tables created with proper relationships
✅ Test data seeded into database

## Test Credentials

### Admin User
- **CNIC**: 12345-6789012-3
- **Email**: admin@voting.com
- **Password**: password123
- **Role**: admin

### Election Commission User
- **CNIC**: 98765-4321098-7
- **Email**: commission@voting.com
- **Password**: password123
- **Role**: election_commission

### Voter Users (5 test voters)
- **CNICs**: 00001-1234567-1 through 00005-1234567-5
- **Emails**: voter1@voting.com through voter5@voting.com
- **Password**: password123 (all)
- **Role**: voter

## API Endpoints - Admin Dashboard

### Authentication
```
POST   /api/auth/login              - Login with CNIC and password
POST   /api/auth/register           - Register new user
POST   /api/auth/logout             - Logout (requires auth)
GET    /api/user                    - Get current user (requires auth)
```

### Admin Dashboard
```
GET    /api/admin/dashboard         - Get dashboard statistics
                                     Returns: { stats: { total_users, total_elections, total_candidates, total_voters } }
```

### User Management (CRUD)
```
GET    /api/admin/users             - List all users
                                     Returns: { users: [...] }
PUT    /api/admin/users?id={id}    - Update user details
DELETE /api/admin/users?id={id}    - Delete user
POST   /api/admin/users/verify?id={id} - Verify/Approve user
                                     Body: { action: 'approve' | 'reject' }
```

### Election Management (CRUD)
```
POST   /api/admin/elections         - Create new election
                                     Returns: { election: {...}, election_id: 1 }
GET    /api/admin/elections         - List all elections with candidates
                                     Returns: { elections: [...] }
PUT    /api/admin/elections?id={id} - Update election details
DELETE /api/admin/elections?id={id} - Delete election
POST   /api/admin/elections/status?id={id} - Update election status
                                     Body: { status: 'draft|published|started|completed' }
```

### Candidate Management (CRUD)
```
POST   /api/admin/candidates        - Create candidate for election
                                     Body: { name, symbol, description, election_id }
GET    /api/admin/candidates        - List candidates (filter by election_id)
                                     Query: ?election_id={id}
PUT    /api/admin/candidates?id={id} - Update candidate
DELETE /api/admin/candidates?id={id} - Delete candidate
```

## Database Structure

### Users Table
- id (int)
- name (string)
- cnic (string, unique)
- email (string, unique)
- password (string, hashed)
- role (enum: 'voter', 'admin', 'election_commission')
- is_verified (boolean)
- created_at, updated_at

### Elections Table
- id (int)
- title (string)
- description (text)
- status (enum: 'draft', 'published', 'started', 'completed')
- start_date (datetime)
- end_date (datetime)
- created_by (foreign key to users)
- created_at, updated_at

### Candidates Table
- id (int)
- name (string)
- symbol (string)
- description (text)
- election_id (foreign key to elections)
- is_verified (boolean)
- verified_by (foreign key to users)
- created_at, updated_at

### Votes Table
- id (int)
- election_id (foreign key to elections)
- voter_id (foreign key to users)
- candidate_id (foreign key to candidates)
- created_at, updated_at
- unique constraint: (election_id, voter_id)

## Response Format Examples

### Success Response
```json
{
  "message": "Action completed",
  "data": {...}
}
```

### Error Response
```json
{
  "error": "Error message or validation errors"
}
```

## Frontend Integration Points
- Frontend API base URL: http://localhost:8000/api
- Authentication: Bearer token in Authorization header
- Token stored in localStorage as 'token'

## Testing Steps
1. Register a new user or login with test admin credentials
2. Access admin dashboard to view statistics
3. Create a new election with title and description
4. Add candidates to the election
5. Update election status from draft to published/started
6. Delete candidates or elections as needed
7. Verify users from the user management panel

All CRUD operations are fully functional and integrated with the frontend!
