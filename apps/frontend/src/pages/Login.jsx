import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore from '../store/useAuthStore';

const inputStyle = {
  width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: '12px', padding: '13px 16px', color: 'white', outline: 'none', fontSize: '15px',
  boxSizing: 'border-box', marginBottom: '16px'
};

const LoginPage = () => {
  const navigate = useNavigate();
  const setUser = useAuthStore(s => s.setUser);
  const setToken = useAuthStore(s => s.setToken);

  const [mode, setMode] = useState('email'); // 'email' | 'otp'
  const [step, setStep] = useState(1); // email=1, 2fa=2, otp-sent=2
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', otp: '', twoFaCode: '', tempToken: '' });
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/login', { email: form.email, password: form.password });
      if (data.require2fa) {
        setForm(f => ({ ...f, tempToken: data.tempToken }));
        setStep(2);
      } else {
        setUser(data.user); setToken(data.token);
        localStorage.setItem('token', data.token);
        navigate('/discovery');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally { setLoading(false); }
  };

  const handle2FA = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/verify-2fa', { tempToken: form.tempToken, token: form.twoFaCode });
      setUser(data.user); setToken(data.token);
      localStorage.setItem('token', data.token);
      navigate('/discovery');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid 2FA code.');
    } finally { setLoading(false); }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.post('/auth/send-otp', { email: form.email });
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP.');
    } finally { setLoading(false); }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/verify-otp', { email: form.email, otp: form.otp });
      setUser(data.user); setToken(data.token);
      localStorage.setItem('token', data.token);
      navigate('/discovery');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--dark-bg)', padding:'20px' }}>
      <div style={{ width:'100%', maxWidth:'400px' }}>
        <div style={{ textAlign:'center', marginBottom:'30px' }}>
          <h1 className="text-gradient" style={{ fontSize:'36px', fontWeight:800 }}>💕 CloseUp</h1>
          <p style={{ color:'var(--dim-text)', fontSize:'14px' }}>Find your spark nearby</p>
        </div>

        <div style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'24px', padding:'32px' }}>
          {/* Mode Toggle */}
          <div style={{ display:'flex', background:'rgba(0,0,0,0.3)', borderRadius:'12px', padding:'4px', marginBottom:'24px' }}>
            {['email','otp'].map(m => (
              <button key={m} onClick={() => { setMode(m); setStep(1); setError(''); }}
                style={{ flex:1, padding:'8px', borderRadius:'10px', border:'none', cursor:'pointer', fontSize:'13px', fontWeight:600,
                  background: mode===m ? 'var(--gradient)' : 'transparent',
                  color: mode===m ? 'white' : 'var(--dim-text)'
                }}>
                {m === 'email' ? '🔑 Password' : '📱 OTP Login'}
              </button>
            ))}
          </div>

          {error && <div style={{ background:'rgba(255,92,92,0.15)', border:'1px solid #FF5C5C', padding:'10px', borderRadius:'10px', marginBottom:'16px', fontSize:'13px', color:'#FF9090' }}>{error}</div>}

          {/* Email + Password Login */}
          {mode === 'email' && step === 1 && (
            <form onSubmit={handleEmailLogin}>
              <input style={inputStyle} type="email" placeholder="Email address" value={form.email} onChange={set('email')} required />
              <input style={inputStyle} type="password" placeholder="Password" value={form.password} onChange={set('password')} required />
              <button className="btn-primary" style={{ width:'100%', marginBottom:'12px' }} disabled={loading}>{loading ? 'Logging in...' : 'Sign In'}</button>
              <p style={{ textAlign:'center', fontSize:'13px', color:'var(--primary)', cursor:'pointer' }} onClick={() => navigate('/forgot-password')}>Forgot Password?</p>
            </form>
          )}

          {/* 2FA Step */}
          {mode === 'email' && step === 2 && (
            <form onSubmit={handle2FA}>
              <p style={{ color:'var(--dim-text)', fontSize:'14px', marginBottom:'16px' }}>Enter the 6-digit code from your authenticator app.</p>
              <input style={inputStyle} type="text" placeholder="2FA Code" value={form.twoFaCode} onChange={set('twoFaCode')} maxLength={6} required />
              <button className="btn-primary" style={{ width:'100%' }} disabled={loading}>{loading ? 'Verifying...' : 'Verify'}</button>
            </form>
          )}

          {/* OTP Step 1 */}
          {mode === 'otp' && step === 1 && (
            <form onSubmit={handleSendOtp}>
              <input style={inputStyle} type="email" placeholder="Your email address" value={form.email} onChange={set('email')} required />
              <button className="btn-primary" style={{ width:'100%' }} disabled={loading}>{loading ? 'Sending...' : 'Send OTP'}</button>
            </form>
          )}

          {/* OTP Step 2 */}
          {mode === 'otp' && step === 2 && (
            <form onSubmit={handleVerifyOtp}>
              <p style={{ color:'var(--dim-text)', fontSize:'13px', marginBottom:'16px' }}>OTP sent to <strong>{form.email}</strong>. Check your inbox.</p>
              <input style={inputStyle} type="text" placeholder="Enter 6-digit OTP" value={form.otp} onChange={set('otp')} maxLength={6} required />
              <button className="btn-primary" style={{ width:'100%', marginBottom:'12px' }} disabled={loading}>{loading ? 'Verifying...' : 'Verify OTP'}</button>
              <p style={{ textAlign:'center', fontSize:'13px', color:'var(--dim-text)', cursor:'pointer' }} onClick={() => setStep(1)}>← Back</p>
            </form>
          )}

          <p style={{ marginTop:'24px', textAlign:'center', fontSize:'13px', color:'var(--dim-text)' }}>
            No account?{' '}
            <span style={{ color:'var(--primary)', cursor:'pointer', fontWeight:600 }} onClick={() => navigate('/signup')}>Sign Up</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
