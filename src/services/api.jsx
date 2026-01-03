import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
	baseURL: API_BASE_URL,
	headers: {
		'Content-Type': 'application/json',
	},
});

api.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem('token');
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => Promise.reject(error)
);

export const authAPI = {
	login: (cnic, password) => api.post('/auth/login', { cnic, password }),
	register: (userData) => api.post('/auth/register', userData),
	logout: () => api.post('/auth/logout'),
	resetPassword: (cnic, newPassword) => api.post('/auth/reset_password', { cnic, new_password: newPassword }),
};

export const adminAPI = {
	getDashboardStats: () => api.get('/admin/dashboard'),
	streamVotes: (electionId) => api.get(`/stream/votes${electionId ? `?election_id=${electionId}` : ''}`),
	getUsers: () => api.get('/admin/users'),
	updateUser: (userId, data) => api.put(`/admin/users?id=${userId}`, data),
	deleteUser: (userId) => api.delete(`/admin/users?id=${userId}`),
	// verification should be performed by commission role; call commission endpoint
	verifyUser: (userId, action) => api.post(`/commission/verify_user?id=${userId}`, { action }),
	createElection: (electionData) => api.post('/admin/elections', electionData),
	getElections: () => api.get('/admin/elections'),
	updateElection: (electionId, data) => api.put(`/admin/elections?id=${electionId}`, data),
	deleteElection: (electionId) => api.delete(`/admin/elections?id=${electionId}`),
	updateElectionStatus: (electionId, status) => api.post(`/admin/elections/status?id=${electionId}`, { status }),
	createCandidate: (candidateData) => api.post('/admin/candidates', candidateData),
	getCandidates: (electionId) => api.get(`/admin/candidates${electionId ? `?election_id=${electionId}` : ''}`),
	updateCandidate: (candidateId, data) => api.put(`/admin/candidates?id=${candidateId}`, data),
	deleteCandidate: (candidateId) => api.delete(`/admin/candidates?id=${candidateId}`),
};

export const commissionAPI = {
	getDashboard: () => api.get('/commission/dashboard'),
	streamVotes: (electionId) => api.get(`/stream/votes${electionId ? `?election_id=${electionId}` : ''}`),
	downloadResults: (electionId) => api.get(`/commission/download_results?election_id=${electionId}`, { responseType: 'blob' }),
	verifyCandidate: (candidateId, action) => api.post('/commission/verify_candidate', { candidateId, action }),
	manageResults: (electionId, action) => api.post('/commission/manage_results', { electionId, action }),
	takeoverElection: (electionId, newStatus, reason) => api.post('/commission/takeover', { electionId, newStatus, reason }),
	getElectionDetails: (electionId) => api.get(`/commission/election_details?id=${electionId}`),
};

export const voterAPI = {
	getDashboard: () => api.get('/voter/dashboard'),
	getCandidates: (electionId) => api.get(`/voter/candidates?election_id=${electionId}`),
	castVote: (electionId, candidateId) => api.post('/voter/vote', { election_id: electionId, candidate_id: candidateId }),
	getResults: (electionId = null) => electionId ? api.get(`/voter/results?election_id=${electionId}`) : api.get('/voter/results'),
	getVoteStatus: (electionId) => api.get(`/voter/vote_status?election_id=${electionId}`),
};

export default api;

