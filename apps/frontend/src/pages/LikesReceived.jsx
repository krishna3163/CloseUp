import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Heart } from 'lucide-react';
import api from '../services/api';

const LikesReceived = () => {
  const [likes, setLikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLikes();
  }, []);

  const fetchLikes = async () => {
    try {
      const { data } = await api.get('/users/likes-received');
      setLikes(data);
    } catch (error) {
      console.error('Failed to fetch likes', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: '100vh', maxWidth: '500px', margin: '0 auto', background: 'var(--dark-bg)', color: 'white' }}>
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', borderBottom: '1px solid var(--glass-border)' }}>
        <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
        <h2 className="text-gradient">Likes Received</h2>
      </div>

      <div style={{ padding: '20px', overflowY: 'auto', height: 'calc(100vh - 80px)' }}>
        {likes.length === 0 && !loading ? (
          <div style={{ textAlign: 'center', marginTop: '50px', color: 'var(--dim-text)' }}>
            No likes yet.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            {likes.map((like, i) => (
              <div key={i} className="glass-card" style={{ padding: '10px', textAlign: 'center' }}>
                <img 
                  src={like.photos?.[0] || 'https://via.placeholder.com/150'} 
                  style={{ width: '100%', height: '150px', borderRadius: '12px', objectFit: 'cover', marginBottom: '10px' }} 
                  alt={like.name}
                />
                <h4 style={{ fontSize: '16px' }}>{like.name}, {like.age}</h4>
                <p style={{ fontSize: '12px', color: 'var(--primary)', marginTop: '5px' }}>
                    {like.likeType === 'superlike' ? '⭐ Super Liked you!' : '❤️ Liked you'}
                </p>
                <div style={{ marginTop: '10px', display: 'flex', gap: '5px' }}>
                    <button className="btn-primary" style={{ flex: 1, padding: '5px', fontSize: '10px' }} onClick={() => navigate('/discovery')}>Like Back</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LikesReceived;
