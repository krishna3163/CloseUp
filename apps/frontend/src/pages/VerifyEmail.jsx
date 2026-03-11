import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';

const inputStyle = {
  width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: '12px', padding: '12px 16px', color: 'white', outline: 'none', fontSize: '15px', boxSizing: 'border-box'
};

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const handleVerify = async () => {
    setStatus('loading');
    try {
      await api.post('/auth/verify-email', { token });
      setStatus('success');
      setTimeout(() => navigate('/login'), 3000);
    } catch {
      setStatus('error');
    }
  };

  return (
    <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--dark-bg)', padding:'20px' }}>
      <div style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'24px', padding:'40px', maxWidth:'400px', width:'100%', textAlign:'center' }}>
        <div style={{ fontSize:'60px', marginBottom:'20px' }}>📧</div>
        <h2 className="text-gradient" style={{ marginBottom:'10px' }}>Verify Your Email</h2>
        {!token ? (
          <p style={{ color:'var(--dim-text)' }}>Check your inbox for a verification link. It expires in 24 hours.</p>
        ) : status === 'success' ? (
          <p style={{ color:'#4CAF50' }}>✅ Email verified! Redirecting to login...</p>
        ) : status === 'error' ? (
          <p style={{ color:'#FF5C5C' }}>❌ Invalid or expired link. Please sign up again.</p>
        ) : (
          <>
            <p style={{ color:'var(--dim-text)', marginBottom:'30px' }}>Click below to activate your account.</p>
            <button className="btn-primary" style={{ width:'100%' }} onClick={handleVerify} disabled={status==='loading'}>
              {status === 'loading' ? 'Verifying...' : 'Verify Email'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
