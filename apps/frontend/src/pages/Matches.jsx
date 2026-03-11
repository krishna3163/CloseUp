import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Heart, Map as MapIcon, User, ChevronLeft } from 'lucide-react';
import api from '../services/api';

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const { data } = await api.get('/match/matches');
      setMatches(data);
    } catch (error) {
      console.error('Failed to fetch matches', error);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      height: '100vh',
      maxWidth: '500px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
        <h2 className="text-gradient">Matches</h2>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px' }}>
        {matches.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '50px', color: 'var(--dim-text)' }}>
            No matches yet. Keep swiping!
          </div>
        ) : (
          matches.map(match => (
            <div 
              key={match.id} 
              onClick={() => navigate(`/chat/${match.id}`)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                padding: '15px 0',
                borderBottom: '1px solid var(--glass-border)',
                cursor: 'pointer'
              }}
            >
              <img 
                src={match.user.photos[0]} 
                alt={match.user.name} 
                style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '18px', fontWeight: '600' }}>{match.user.name}</h4>
                <p style={{ color: 'var(--dim-text)', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {match.lastMessage?.text || "New Match! Say hi 👋"}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom Nav */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '70px',
        background: 'rgba(20, 20, 25, 0.8)',
        backdropFilter: 'blur(20px)',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingBottom: '10px',
        zIndex: 100
      }}>
        <Heart size={24} style={{ color: 'var(--dim-text)' }} onClick={() => navigate('/discovery')} />
        <MapIcon size={24} style={{ color: 'var(--dim-text)' }} onClick={() => navigate('/map')} />
        <MessageCircle size={24} style={{ color: 'var(--primary)' }} />
        <User size={24} style={{ color: 'var(--dim-text)' }} onClick={() => navigate('/profile')} />
      </div>
    </div>
  );
};

export default Matches;
