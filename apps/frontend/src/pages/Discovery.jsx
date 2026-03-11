import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, Map as MapIcon, MessageCircle, User } from 'lucide-react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const Discovery = () => {
  const [users, setUsers] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNearbyUsers();
  }, []);

  const fetchNearbyUsers = async () => {
    try {
      const { data } = await api.get('/users/nearby');
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch nearby users', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const [direction, setDirection] = useState(null);

  const handleSwipe = async (userId, type) => {
    setDirection(type === 'dislike' ? 'left' : 'right');
    try {
      const { data } = await api.post('/match/like', { toUserId: userId, type });
      if (data.isMatch) {
         // Custom match modal or alert
         alert(`🔥 IT'S A MATCH! You and ${users[currentIndex].name} liked each other.`);
      }
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
        setDirection(null);
      }, 300);
    } catch (error) {
      console.error('Swipe error', error);
      setCurrentIndex(prev => prev + 1);
      setDirection(null);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '100px' }}>Finding people near you...</div>;

  const currentUser = users[currentIndex];

  return (
    <div className="discovery-container" style={{
      height: '100vh',
      maxWidth: '500px',
      margin: '0 auto',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{
        padding: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h2 className="text-gradient">Discover</h2>
        <MapIcon style={{ color: 'var(--dim-text)', cursor: 'pointer' }} onClick={() => navigate('/map')} />
      </div>

      {/* Card Stack */}
      <div style={{ flex: 1, position: 'relative', padding: '10px' }}>
        <AnimatePresence custom={direction}>
          {currentUser ? (
            <motion.div
              key={currentUser._id}
              custom={direction}
              initial={{ scale: 0.9, opacity: 0, rotate: -5 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={(custom) => ({
                x: custom === 'right' ? 1000 : (custom === 'left' ? -1000 : 0),
                y: custom === 'up' ? -1000 : 0,
                opacity: 0,
                rotate: custom === 'right' ? 20 : (custom === 'left' ? -20 : 0),
                transition: { duration: 0.5 }
              })}
              className="glass-card"
              style={{
                height: '80%',
                width: '100%',
                position: 'absolute',
                backgroundImage: `url(${currentUser.photos[0] || 'https://via.placeholder.com/500'})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: '20px',
                borderRadius: '30px',
                overflow: 'hidden'
              }}
            >
              <div style={{
                background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                margin: '-20px',
                padding: '20px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div>
                        <h3 style={{ fontSize: '24px', fontWeight: '700' }}>{currentUser.name}, {currentUser.age}</h3>
                        <p style={{ color: '#ccc', marginTop: '5px' }}>{currentUser.bio}</p>
                    </div>
                    {currentUser.verificationStatus === 'verified' && (
                        <div style={{ background: '#3b82f6', borderRadius: '50%', padding: '4px' }}>
                            <Star size={14} fill="white" color="white" />
                        </div>
                    )}
                </div>
              </div>
            </motion.div>
          ) : (
            <div style={{ textAlign: 'center', marginTop: '100px' }}>
              <h3>No more people nearby!</h3>
              <p style={{ color: 'var(--dim-text)' }}>Try expanding your search radius in settings.</p>
              <button className="btn-primary" style={{ marginTop: '20px' }} onClick={fetchNearbyUsers}>Refresh Feed</button>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Buttons */}
      {currentUser && (
        <div style={{
          padding: '20px 40px',
          display: 'flex',
          justifyContent: 'center',
          gap: '20px',
          alignItems: 'center',
          marginBottom: '80px'
        }}>
          <button 
            onClick={() => handleSwipe(currentUser._id, 'dislike')}
            style={{
              width: '55px',
              height: '55px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid var(--glass-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FF5C5C'
            }}
          >
            <X size={28} />
          </button>
          
          <button 
            onClick={() => {
                setDirection('up');
                handleSwipe(currentUser._id, 'superlike');
            }}
            style={{
              width: '45px',
              height: '45px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid var(--glass-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#3b82f6'
            }}
          >
            <Star size={24} fill="#3b82f6" />
          </button>

          <button 
            onClick={() => handleSwipe(currentUser._id, 'like')}
            style={{
              width: '65px',
              height: '65px',
              borderRadius: '50%',
              background: 'var(--gradient)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: '0 4px 15px var(--primary-glow)'
            }}
          >
            <Heart size={32} fill="white" />
          </button>
        </div>
      )}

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
        <Heart size={24} style={{ color: 'var(--primary)' }} />
        <MapIcon size={24} style={{ color: 'var(--dim-text)' }} onClick={() => navigate('/map')} />
        <MessageCircle size={24} style={{ color: 'var(--dim-text)' }} onClick={() => navigate('/matches')} />
        <User size={24} style={{ color: 'var(--dim-text)' }} onClick={() => navigate('/profile')} />
      </div>
    </div>
  );
};

export default Discovery;
