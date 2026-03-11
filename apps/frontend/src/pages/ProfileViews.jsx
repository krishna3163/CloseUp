import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Eye } from 'lucide-react';
import api from '../services/api';

const ProfileViews = () => {
  const [views, setViews] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchViews();
  }, []);

  const fetchViews = async () => {
    try {
      const { data } = await api.get('/users/profile-views');
      setViews(data);
    } catch (error) {
      console.error('Failed to fetch views', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: '100vh', maxWidth: '500px', margin: '0 auto', background: 'var(--dark-bg)', color: 'white' }}>
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', borderBottom: '1px solid var(--glass-border)' }}>
        <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
        <h2 className="text-gradient">Profile Views</h2>
      </div>

      <div style={{ padding: '0 20px', overflowY: 'auto' }}>
        {views.length === 0 && !loading ? (
          <div style={{ textAlign: 'center', marginTop: '50px', color: 'var(--dim-text)' }}>
            No one has viewed your profile yet.
          </div>
        ) : (
          <div>
            {views.map((view, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
                <img 
                  src={view.photos?.[0] || 'https://via.placeholder.com/150'} 
                  style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} 
                  alt={view.name}
                />
                <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '16px' }}>{view.name}, {view.age}</h4>
                    <p style={{ fontSize: '12px', color: 'var(--dim-text)' }}>
                        Viewed {new Date(view.viewedAt).toLocaleDateString()}
                    </p>
                </div>
                <Eye size={18} color="var(--primary)" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileViews;
