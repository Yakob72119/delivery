import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const DeliveryLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('deliveryboy_token');
    if (token) {
      navigate('/shops');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
  
    try {
      const response = await axios.post(`https://backend.yeniesuq.com/api/deliveryboy/login`, { email, password });
      const { token } = response.data;
  
      if (token) {
        localStorage.setItem('deliveryboy_token', token);
        alert('Login Successful!');
        
        // Ensure navigation happens *after* storing the token
        navigate('/delivery');
      } else { 
        throw new Error('Token not found in the response');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-green-200 p-8 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-serif text-center text-green-700 mb-6">Delivery Login</h2>

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-sm"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-sm"
            />
          </div>

          {/* Error Message */}
          {error && <div className="text-red-600 text-sm mb-4 text-center">{error}</div>}

          {/* Submit Button */}
          <button
            type="submit"
            className={`w-full py-3 px-4 font-semibold rounded-lg transition-all duration-300 ${
              loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DeliveryLogin;
