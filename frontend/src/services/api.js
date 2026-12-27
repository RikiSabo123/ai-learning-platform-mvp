import axios from 'axios';
const API_BASE_URL = 'http://localhost:3000/api';
// Create an Axios instance with the base URL and default headers
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Sends the HTTP-only login cookie. JavaScript never sees the token.
  withCredentials: true
});

export default api;