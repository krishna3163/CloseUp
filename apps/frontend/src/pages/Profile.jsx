import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, LogOut, Shield, MapPin, Bell, ChevronRight, ChevronLeft } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const Profile = () => {
  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);
  const logout = useAuthStore(state => state.logout);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('auth-storage') ? JSON.parse(localStorage.getItem('auth-storage')).state.token : null;
      const res = await fetch('http://localhost:5000/api/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setUser(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem('token');
    navigate('/login');
  };

  const menuItems = [
    { icon: <MapPin size={20} />, label: 'Location Settings', value: user?.settings?.location?.radius + ' km', path: '/settings/location' },
    { icon: <Bell size={20} />, label: 'Notifications', value: 'On', path: '/settings/notifications' },
    { icon: <Shield size={20} />, label: 'Privacy & Safety', value: '', path: '/settings/privacy' },
    { icon: <Settings size={20} />, label: 'Discovery Preferences', value: '', path: '/settings/preferences' },
    { icon: <Shield size={20} />, label: 'Security & Account', value: '', path: '/settings/security' },
    { icon: <Shield size={20} />, label: 'Bug Report', value: '', path: '/bug-report' },
  ];

  return (
    <div style={{
      height: '100vh',
      maxWidth: '500px',
      margin: '0 auto',
      background: 'var(--dark-bg)',
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'auto'
    }}>
      {/* Header */}
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
        <h2 className="text-gradient">My Profile</h2>
      </div>

      {/* User Info */}
      <div style={{ textAlign: 'center', padding: '10px 0' }}>
        <div style={{
          width: '100px',
          height: '100px',
          borderRadius: '50%',
          border: '3px solid var(--primary)',
          padding: '3px',
          margin: '0 auto 10px'
        }}>
          {user?.photos?.[0] ? (
              <img src={user.photos[0]} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
          ) : (
            <div style={{
                width: '100%', height: '100%', borderRadius: '50%', background: 'var(--gradient)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px'
            }}>
                {user?.name?.[0] || 'U'}
            </div>
          )}
        </div>
        <h3>{user?.name || 'User Name'}</h3>
        <p style={{ color: 'var(--dim-text)', fontSize: '13px' }}>{user?.email || 'user@example.com'}</p>
        
        <button 
          className="btn-primary" 
          style={{ marginTop: '15px', padding: '8px 20px', fontSize: '14px' }}
          onClick={() => navigate('/settings/profile')}
        >
          Edit Profile
        </button>
      </div>

      {/* Stats Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(3, 1fr)', 
        gap: '15px', 
        padding: '20px',
        borderBottom: '1px solid var(--glass-border)'
      }}>
        <div 
          onClick={() => navigate('/likes')}
          style={{ textAlign: 'center', background: 'var(--glass)', padding: '15px', borderRadius: '15px', cursor: 'pointer' }}
        >
          <h4 style={{ fontSize: '18px' }}>{user?.stats?.likes || 0}</h4>
          <p style={{ color: 'var(--dim-text)', fontSize: '11px' }}>Likes</p>
        </div>
        <div 
          onClick={() => navigate('/matches')}
          style={{ textAlign: 'center', background: 'var(--glass)', padding: '15px', borderRadius: '15px', cursor: 'pointer' }}
        >
          <h4 style={{ fontSize: '18px' }}>{user?.stats?.matches || 0}</h4>
          <p style={{ color: 'var(--dim-text)', fontSize: '11px' }}>Matches</p>
        </div>
        <div 
          onClick={() => navigate('/views')}
          style={{ textAlign: 'center', background: 'var(--glass)', padding: '15px', borderRadius: '15px', cursor: 'pointer' }}
        >
          <h4 style={{ fontSize: '18px' }}>{user?.stats?.views || 0}</h4>
          <p style={{ color: 'var(--dim-text)', fontSize: '11px' }}>Views</p>
        </div>
      </div>

      {/* Menu */}
      <div style={{ flex: 1, padding: '10px 20px' }}>
        {menuItems.map((item, i) => (
          <div key={i} 
            onClick={() => navigate(item.path)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 0',
              borderBottom: '1px solid var(--glass-border)',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ color: 'var(--primary)' }}>{item.icon}</div>
              <span style={{ fontSize: '14px' }}>{item.label}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--dim-text)' }}>
              <span style={{ fontSize: '12px' }}>{item.value}</span>
              <ChevronRight size={16} />
            </div>
          </div>
        ))}

        <div 
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
            padding: '18px 0',
            color: '#FF5C5C',
            cursor: 'pointer'
          }}
        >
          <LogOut size={20} />
          <span style={{ fontSize: '14px' }}>Logout</span>
        </div>
      </div>
    </div>
  );
};

export default Profile;
