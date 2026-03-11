import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Zap, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const ShakeDiscovery = () => {
  const [shaking, setShaking] = useState(false);
  const [matchedUser, setMatchedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let lastX, lastY, lastZ;
    let threshold = 15;

    const handleMotion = (e) => {
      let acc = e.accelerationIncludingGravity;
      if (!acc) return;

      if (lastX !== undefined) {
        let deltaX = Math.abs(lastX - acc.x);
        let deltaY = Math.abs(lastY - acc.y);
        let deltaZ = Math.abs(lastZ - acc.z);

        if ((deltaX > threshold && deltaY > threshold) || 
            (deltaX > threshold && deltaZ > threshold) || 
            (deltaY > threshold && deltaZ > threshold)) {
          triggerShake();
        }
      }

      lastX = acc.x;
      lastY = acc.y;
      lastZ = acc.z;
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, []);

  const triggerShake = async () => {
    if (shaking || loading) return;
    setShaking(true);
    setLoading(true);

    // Simulate shake animation duration
    setTimeout(async () => {
      try {
        // In real app, call endpoint for random nearby user
        const { data } = await api.get('/users/nearby');
        if (data.length > 0) {
          const randomUser = data[Math.floor(Math.random() * data.length)];
          setMatchedUser(randomUser);
        }
      } catch (error) {
        console.error('Shake discovery failed', error);
      } finally {
        setShaking(false);
        setLoading(false);
      }
    }, 1500);
  };

  return (
    <div style={{
      height: '100vh',
      maxWidth: '500px',
      margin: '0 auto',
      background: 'var(--dark-bg)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      textAlign: 'center'
    }}>
      <ChevronLeft 
        onClick={() => navigate(-1)} 
        style={{ position: 'absolute', top: '20px', left: '20px', cursor: 'pointer' }} 
      />

      <AnimatePresence mode="wait">
        {!matchedUser ? (
          <motion.div
            key="shaker"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            <motion.div
              animate={shaking ? {
                rotate: [0, -10, 10, -10, 10, 0],
                x: [0, -5, 5, -5, 5, 0]
              } : {}}
              transition={{ repeat: shaking ? Infinity : 0, duration: 0.2 }}
              style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: 'var(--glass)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '30px',
                color: 'var(--primary)',
                boxShadow: shaking ? '0 0 30px var(--primary-glow)' : 'none'
              }}
            >
              <Smartphone size={60} />
            </motion.div>
            <h2 className="text-gradient">Shake to Discover</h2>
            <p style={{ color: 'var(--dim-text)', marginTop: '10px' }}>
              Shake your phone to find a random <br /> nearby person!
            </p>
            
            <button 
              className="btn-primary" 
              style={{ marginTop: '40px' }}
              onClick={triggerShake}
            >
              Simulate Shake
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card"
            style={{ padding: '30px', width: '100%', maxWidth: '350px' }}
          >
            <Zap style={{ color: '#FFD700', marginBottom: '15px' }} />
            <h3 style={{ marginBottom: '20px' }}>Quick Match Found!</h3>
            <img 
              src={matchedUser.photos[0] || 'https://via.placeholder.com/150'} 
              style={{ width: '150px', height: '150px', borderRadius: '20px', objectFit: 'cover', marginBottom: '20px' }}
              alt={matchedUser.name}
            />
            <h2>{matchedUser.name}, {matchedUser.age}</h2>
            <p style={{ color: 'var(--dim-text)', marginTop: '10px', marginBottom: '30px' }}>
              {matchedUser.bio}
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={() => navigate('/discovery')}>Like</button>
              <button 
                style={{ flex: 1, background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '16px', color: 'white' }}
                onClick={() => setMatchedUser(null)}
              >
                Skip
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShakeDiscovery;
