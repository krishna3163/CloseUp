import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ShieldCheck, ShieldOff, Key, Trash2 } from 'lucide-react';
import api from '../services/api';

const inputStyle = {
  width:'100%', background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.15)',
  borderRadius:'12px', padding:'12px 16px', color:'white', outline:'none', fontSize:'14px',
  boxSizing:'border-box'
};

const SecuritySettings = () => {
  const navigate = useNavigate();
  const [section, setSection] = useState(null);
  const [form, setForm] = useState({ currentPassword:'', newPassword:'', confirmPassword:'', twoFaCode:'', deletePassword:'' });
  const [qrCode, setQrCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) return setError("Passwords don't match.");
    setLoading(true); setError(''); setMessage('');
    try {
      await api.post('/auth/change-password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      setMessage('Password changed successfully!');
      setSection(null);
    } catch (err) { setError(err.response?.data?.message || 'Failed.'); }
    finally { setLoading(false); }
  };

  const handleSetup2FA = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/auth/setup-2fa');
      setQrCode(data.qrCode);
      setSection('enable2fa');
    } catch (err) { setError('Failed to setup 2FA.'); }
    finally { setLoading(false); }
  };

  const handleEnable2FA = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.post('/auth/enable-2fa', { token: form.twoFaCode });
      setMessage('2FA enabled! Your account is now more secure. ✅');
      setSection(null);
    } catch (err) { setError(err.response?.data?.message || 'Invalid code.'); }
    finally { setLoading(false); }
  };

  const handleDisable2FA = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.post('/auth/disable-2fa', { token: form.twoFaCode });
      setMessage('2FA disabled.');
      setSection(null);
    } catch (err) { setError(err.response?.data?.message || 'Invalid code.'); }
    finally { setLoading(false); }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!window.confirm('This is permanent. Are you sure?')) return;
    setLoading(true); setError('');
    try {
      await api.delete('/auth/account', { data: { password: form.deletePassword } });
      localStorage.clear();
      navigate('/login');
    } catch (err) { setError(err.response?.data?.message || 'Failed to delete account.'); }
    finally { setLoading(false); }
  };

  const menuItems = [
    { icon: <Key size={20}/>, label: 'Change Password', id: 'changePassword' },
    { icon: <ShieldCheck size={20}/>, label: 'Enable 2FA', action: handleSetup2FA },
    { icon: <ShieldOff size={20}/>, label: 'Disable 2FA', id: 'disable2fa' },
    { icon: <Trash2 size={20} color="#FF5C5C"/>, label: 'Delete Account', id: 'deleteAccount', danger: true }
  ];

  return (
    <div style={{ height:'100vh', maxWidth:'500px', margin:'0 auto', background:'var(--dark-bg)', color:'white', overflowY:'auto' }}>
      <div style={{ padding:'20px', display:'flex', alignItems:'center', gap:'15px', borderBottom:'1px solid var(--glass-border)' }}>
        <ChevronLeft onClick={() => navigate(-1)} style={{ cursor:'pointer' }}/>
        <h2 className="text-gradient">Security & Account</h2>
      </div>

      {message && <div style={{ margin:'16px 20px', background:'rgba(76,175,80,0.15)', border:'1px solid #4CAF50', padding:'12px', borderRadius:'12px', fontSize:'13px', color:'#81C784' }}>{message}</div>}
      {error && <div style={{ margin:'16px 20px', background:'rgba(255,92,92,0.15)', border:'1px solid #FF5C5C', padding:'12px', borderRadius:'12px', fontSize:'13px', color:'#FF9090' }}>{error}</div>}

      {!section && (
        <div style={{ padding:'20px' }}>
          {menuItems.map((item, i) => (
            <div key={i}
              onClick={() => item.action ? item.action() : setSection(item.id)}
              style={{ display:'flex', alignItems:'center', gap:'15px', padding:'18px 0', borderBottom:'1px solid var(--glass-border)', cursor:'pointer', color: item.danger ? '#FF5C5C' : 'white' }}
            >
              <span style={{ color: item.danger ? '#FF5C5C' : 'var(--primary)' }}>{item.icon}</span>
              <span style={{ fontSize:'15px' }}>{item.label}</span>
            </div>
          ))}
        </div>
      )}

      {section === 'changePassword' && (
        <form onSubmit={handleChangePassword} style={{ padding:'20px', display:'flex', flexDirection:'column', gap:'12px' }}>
          <input style={inputStyle} type="password" placeholder="Current Password" onChange={set('currentPassword')} required />
          <input style={inputStyle} type="password" placeholder="New Password" onChange={set('newPassword')} minLength={8} required />
          <input style={inputStyle} type="password" placeholder="Confirm New Password" onChange={set('confirmPassword')} required />
          <button className="btn-primary" style={{ marginTop:'8px' }} disabled={loading}>{loading ? 'Saving...' : 'Change Password'}</button>
          <button type="button" onClick={() => setSection(null)} style={{ background:'none', border:'none', color:'var(--dim-text)', fontSize:'13px', cursor:'pointer' }}>← Cancel</button>
        </form>
      )}

      {section === 'enable2fa' && (
        <form onSubmit={handleEnable2FA} style={{ padding:'20px', textAlign:'center' }}>
          <p style={{ color:'var(--dim-text)', fontSize:'13px', marginBottom:'16px' }}>Scan this QR code with Google Authenticator:</p>
          {qrCode && <img src={qrCode} style={{ width:'180px', height:'180px', margin:'0 auto 20px', display:'block', borderRadius:'12px' }} alt="2FA QR"/>}
          <input style={inputStyle} type="text" placeholder="Enter code from app to confirm" value={form.twoFaCode} onChange={set('twoFaCode')} maxLength={6} required />
          <button className="btn-primary" style={{ width:'100%', marginTop:'8px' }} disabled={loading}>{loading ? 'Enabling...' : 'Enable 2FA'}</button>
          <button type="button" onClick={() => setSection(null)} style={{ background:'none', border:'none', color:'var(--dim-text)', fontSize:'13px', cursor:'pointer', marginTop:'10px' }}>← Cancel</button>
        </form>
      )}

      {section === 'disable2fa' && (
        <form onSubmit={handleDisable2FA} style={{ padding:'20px', display:'flex', flexDirection:'column', gap:'12px' }}>
          <p style={{ color:'var(--dim-text)', fontSize:'13px' }}>Enter your current 2FA code to disable:</p>
          <input style={inputStyle} type="text" placeholder="2FA Code" value={form.twoFaCode} onChange={set('twoFaCode')} maxLength={6} required />
          <button className="btn-primary" disabled={loading}>{loading ? 'Disabling...' : 'Disable 2FA'}</button>
          <button type="button" onClick={() => setSection(null)} style={{ background:'none', border:'none', color:'var(--dim-text)', fontSize:'13px', cursor:'pointer' }}>← Cancel</button>
        </form>
      )}

      {section === 'deleteAccount' && (
        <form onSubmit={handleDeleteAccount} style={{ padding:'20px' }}>
          <div style={{ background:'rgba(255,92,92,0.1)', border:'1px solid #FF5C5C', borderRadius:'12px', padding:'16px', marginBottom:'20px' }}>
            <p style={{ color:'#FF9090', fontSize:'13px', lineHeight:'1.6' }}>
              ⚠️ <strong>This is permanent.</strong> Your profile, matches, and all data will be removed immediately.
            </p>
          </div>
          <input style={inputStyle} type="password" placeholder="Confirm your password to delete" onChange={set('deletePassword')} required />
          <button type="submit" style={{ width:'100%', padding:'14px', borderRadius:'25px', background:'#FF5C5C', border:'none', color:'white', fontWeight:700, cursor:'pointer', marginTop:'8px' }} disabled={loading}>
            {loading ? 'Deleting...' : '🗑️ Delete My Account Permanently'}
          </button>
          <button type="button" onClick={() => setSection(null)} style={{ background:'none', border:'none', color:'var(--dim-text)', fontSize:'13px', cursor:'pointer', marginTop:'12px', display:'block', margin:'12px auto 0' }}>← Cancel</button>
        </form>
      )}
    </div>
  );
};

export default SecuritySettings;
