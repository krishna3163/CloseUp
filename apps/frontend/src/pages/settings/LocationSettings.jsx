import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Globe, Navigation, Trash2, RefreshCw } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

const LocationSettings = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const updateSettings = useAuthStore(state => state.updateSettings);

  const [settings, setSettings] = useState({
    gpsEnabled: user?.settings?.location?.gpsEnabled ?? true,
    radius: user?.settings?.location?.radius || 50,
    globalMode: user?.settings?.location?.globalMode || false,
    accuracy: user?.settings?.location?.accuracy || 'High',
    hideDistance: user?.settings?.privacy?.hideDistance || false
  });

  const handleToggle = async (name, value) => {
    setSettings(prev => ({ ...prev, [name]: value }));
    const category = (name === 'hideDistance') ? 'privacy' : 'location';
    await updateSettings(category, { [name]: value });
  };

  const handleSliderChange = (e) => {
      const val = parseInt(e.target.value);
      setSettings(prev => ({ ...prev, radius: val }));
      // In real app, debounce this
  };

  const saveRadius = async () => {
      await updateSettings('location', { radius: settings.radius });
      alert("Radius Saved!");
  };

  const Toggle = ({ label, name }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
      <span>{label}</span>
      <input 
        type="checkbox" 
        checked={settings[name]} 
        onChange={(e) => handleToggle(name, e.target.checked)}
        style={{ width: '40px', height: '20px', cursor: 'pointer' }}
      />
    </div>
  );

  return (
    <div className="settings-page" style={{ height: '100vh', maxWidth: '500px', margin: '0 auto', background: 'var(--dark-bg)', color: 'white' }}>
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', borderBottom: '1px solid var(--glass-border)' }}>
        <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
        <h2 className="text-gradient">Location Settings</h2>
      </div>

      <div style={{ padding: '20px' }}>
        {/* 1: GPS Enabled */}
        <Toggle label="Allow GPS Access" name="gpsEnabled" />

        {/* 2: Search Radius */}
        <div style={{ padding: '20px 0', borderBottom: '1px solid var(--glass-border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>Search Radius</span>
            <span style={{ color: 'var(--primary)' }}>{settings.radius} km</span>
          </div>
          <input 
            type="range" min="1" max="100" 
            value={settings.radius} 
            onChange={handleSliderChange}
            onMouseUp={saveRadius}
            style={{ width: '100%' }}
          />
        </div>

        {/* 3: Global Mode */}
        <Toggle label="Global Mode (Show people around the world)" name="globalMode" />

        {/* 4, 5: Preferred Cities */}
        <div style={{ padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
          <p style={{ fontSize: '14px', color: 'var(--dim-text)', marginBottom: '10px' }}>Preferred Cities</p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <span style={{ background: 'var(--glass)', padding: '5px 15px', borderRadius: '15px', fontSize: '12px' }}>Mumbai</span>
            <button onClick={() => alert("Added Delhi")} style={{ background: 'none', border: '1px dashed var(--glass-border)', color: 'white', borderRadius: '15px', padding: '5px 15px', fontSize: '12px', cursor: 'pointer' }}>+ Add City</button>
          </div>
        </div>

        {/* 6: Hide My Distance */}
        <Toggle label="Hide My Distance from Others" name="hideDistance" />

        {/* 7: Accuracy */}
        <div style={{ padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
          <p style={{ fontSize: '14px', color: 'var(--dim-text)', marginBottom: '10px' }}>Location Accuracy</p>
          <div style={{ display: 'flex', gap: '10px' }}>
            {['Low', 'Medium', 'High'].map(acc => (
              <button 
                key={acc}
                onClick={() => handleToggle('accuracy', acc)}
                style={{ 
                    flex: 1, 
                    padding: '8px', 
                    borderRadius: '8px', 
                    border: '1px solid var(--glass-border)',
                    background: settings.accuracy === acc ? 'var(--primary)' : 'var(--dark-card)',
                    color: 'white',
                    cursor: 'pointer'
                }}
              >
                {acc}
              </button>
            ))}
          </div>
        </div>

        {/* 8: Auto Update */}
        <Toggle label="Auto-update location on open" name="autoUpdate" />

        {/* 9: Default Location Override */}
        <div style={{ padding: '15px 0', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Manually Set Location</span>
          <Navigation size={20} color="var(--dim-text)" style={{ cursor: 'pointer' }} onClick={() => alert("Map picker opened")} />
        </div>

        {/* 10: Travel Mode */}
        <Toggle label="Travel Mode (Active till tomorrow)" name="travelMode" />

        {/* 11: Local Only */}
        <Toggle label="Show People in Current City Only" name="cityOnly" />

        {/* 12: Clear History */}
        <div style={{ padding: '20px 0', display: 'flex', gap: '10px' }}>
          <button 
            style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'var(--dark-card)', border: '1px solid var(--glass-border)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            onClick={() => alert("History Cleared")}
          >
            <Trash2 size={18} /> Clear Data
          </button>
          <button 
            style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'var(--gradient)', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            onClick={() => alert("Location Updated")}
          >
            <RefreshCw size={18} /> Update Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationSettings;
