const API_URL = '/api';

const fetchWithAuth = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }

  return data;
};

export const loginUser = (email, password) => 
  fetchWithAuth('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

export const registerUser = (email, password) => 
  fetchWithAuth('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });

export const googleLogin = (credential) => 
  fetchWithAuth('/auth/google-login', { method: 'POST', body: JSON.stringify({ credential }) });

export const summarizeEmail = (emailText) => 
  fetchWithAuth('/summarize', { method: 'POST', body: JSON.stringify({ emailText }) });

export const summarizeGuestEmail = async (emailText) => {
  const response = await fetch(`${API_URL}/summarize-guest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailText })
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }
  return data;
};

export const getHistory = () => fetchWithAuth('/history');
export const getUsage = () => fetchWithAuth('/usage');
