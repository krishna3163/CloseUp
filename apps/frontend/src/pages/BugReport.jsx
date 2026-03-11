import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Send, AlertTriangle } from 'lucide-react';
import { supabase } from '../services/supabase';
import useAuthStore from '../store/useAuthStore';

const BugReport = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) return alert("Please fill all fields");

    setLoading(true);
    try {
      const { error } = await supabase
        .from('bug_reports')
        .insert([
          { 
            user_id: user?._id || 'anonymous', 
            title, 
            description 
          }
        ]);

      if (error) throw error;

      alert("Bug reported successfully to Supabase! We will check it.");
      navigate('/profile');
    } catch (err) {
      console.error(err);
      alert("Failed to report bug: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: '100vh', maxWidth: '500px', margin: '0 auto', background: 'var(--dark-bg)', color: 'white' }}>
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', borderBottom: '1px solid var(--glass-border)' }}>
        <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
        <h2 className="text-gradient">Report a Bug</h2>
      </div>

      <div style={{ padding: '20px' }}>
        <div style={{ background: 'rgba(255, 165, 0, 0.1)', padding: '15px', borderRadius: '10px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
            <AlertTriangle color="orange" size={24} />
            <p style={{ fontSize: '12px', color: '#ffcc00' }}>Your report will be saved directly to our Supabase database for tracking.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontSize: '14px' }}>Issue Title</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. App crashes when swiping"
              style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '12px', borderRadius: '8px', color: 'white' }}
            />
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontSize: '14px' }}>Describe the problem</label>
            <textarea 
              rows="5"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please provide details..."
              style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '12px', borderRadius: '8px', color: 'white', resize: 'none' }}
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary" 
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
          >
            {loading ? 'Submitting...' : <><Send size={18}/> Submit Report</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BugReport;
