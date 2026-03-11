import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const inputStyle = {
  width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: '12px', padding: '13px 16px', color: 'white', outline: 'none', fontSize: '15px',
  boxSizing: 'border-box', marginBottom: '16px'
};

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = email, 2 = reset form
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSendReset = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      await api.post('/auth/forgot-password', { email });
      setMessage('Reset email sent! Check your inbox.');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email.');
    } finally { setLoading(false); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setMessage('Password reset! Redirecting...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--dark-bg)', padding:'20px' }}>
      <div style={{ width:'100%', maxWidth:'400px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'24px', padding:'32px' }}>
        <h2 className="text-gradient" style={{ marginBottom:'8px' }}>🔐 Reset Password</h2>
        <p style={{ color:'var(--dim-text)', fontSize:'13px', marginBottom:'24px' }}>
          {step === 1 ? "Enter your email and we'll send a reset link." : "Paste the token from the email and set a new password."}
        </p>
        {error && <div style={{ background:'rgba(255,92,92,0.15)', border:'1px solid #FF5C5C', padding:'10px', borderRadius:'10px', marginBottom:'16px', fontSize:'13px', color:'#FF9090' }}>{error}</div>}
        {message && <div style={{ background:'rgba(76,175,80,0.15)', border:'1px solid #4CAF50', padding:'10px', borderRadius:'10px', marginBottom:'16px', fontSize:'13px', color:'#81C784' }}>{message}</div>}

        {step === 1 && (
          <form onSubmit={handleSendReset}>
            <input style={inputStyle} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required />
            <button className="btn-primary" style={{ width:'100%' }} disabled={loading}>{loading ? 'Sending...' : 'Send Reset Email'}</button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={handleResetPassword}>
            <input style={inputStyle} type="text" placeholder="Paste reset token from email" value={token} onChange={e => setToken(e.target.value)} required />
            <input style={inputStyle} type="password" placeholder="New Password (min 8 chars)" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={8} required />
            <button className="btn-primary" style={{ width:'100%' }} disabled={loading}>{loading ? 'Resetting...' : 'Reset Password'}</button>
          </form>
        )}
        <p style={{ marginTop:'20px', textAlign:'center', fontSize:'13px', color:'var(--primary)', cursor:'pointer' }} onClick={() => navigate('/login')}>← Back to Login</p>
      </div>
    </div>
  );
};

export default ForgotPassword;
