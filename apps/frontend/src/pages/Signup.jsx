import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import api from '../services/api';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    gender: 'male'
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore(state => state.setUser);
  const setToken = useAuthStore(state => state.setToken);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/signup', formData);
      setAuth(data.user);
      setToken(data.token);
      localStorage.setItem('token', data.token);
      navigate('/discovery');
    } catch (error) {
      alert(error.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container" style={{
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="glass-card" style={{
        maxWidth: '450px',
        width: '100%',
        padding: '40px',
        textAlign: 'center'
      }}>
        <h1 className="text-gradient" style={{ fontSize: '32px', marginBottom: '10px' }}>Create Account</h1>
        <p style={{ color: 'var(--dim-text)', marginBottom: '30px' }}>Join the community today</p>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px', textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>Full Name</label>
            <input name="name" type="text" placeholder="John Doe" required onChange={handleChange} />
          </div>
          <div style={{ marginBottom: '15px', textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>Email</label>
            <input name="email" type="email" placeholder="name@example.com" required onChange={handleChange} />
          </div>
          <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>Age</label>
              <input name="age" type="number" placeholder="21" required onChange={handleChange} />
            </div>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>Gender</label>
              <select 
                name="gender" 
                onChange={handleChange}
                style={{
                  background: 'var(--dark-card)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '12px',
                  padding: '12px',
                  color: 'white',
                  width: '100%'
                }}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: '25px', textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>Password</label>
            <input name="password" type="password" placeholder="••••••••" required onChange={handleChange} />
          </div>
          
          <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Continue'}
          </button>
        </form>
        
        <p style={{ marginTop: '20px', fontSize: '14px', color: 'var(--dim-text)' }}>
          Already have an account? <span style={{ color: 'var(--primary)', cursor: 'pointer' }} onClick={() => navigate('/login')}>Log In</span>
        </p>
      </div>
    </div>
  );
};

export default Signup;
