import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Filter, Users, Calendar, MapPin, Camera, CheckCircle, Ruler, Star, Languages, Wine, GraduationCap, Target } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

const PreferencesSettings = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const updateProfile = useAuthStore(state => state.updateProfile);

  const [prefs, setPrefs] = useState({
    showMe: user?.preferences?.gender?.[0] || 'Everyone',
    ageMin: user?.preferences?.ageRange?.min || 18,
    ageMax: user?.preferences?.ageRange?.max || 100,
    distance: user?.preferences?.maxDistance || 50,
    photosOnly: user?.preferences?.photosOnly ?? false,
    verifiedOnly: user?.preferences?.verifiedOnly ?? false,
    height: 165,
    language: 'English',
    goal: 'Long-term'
  });

  const handleUpdate = async (name, value) => {
    const newPrefs = { ...prefs, [name]: value };
    setPrefs(newPrefs);
    
    // Map to backend structure
    const payload = {
        preferences: {
            gender: newPrefs.showMe === 'Everyone' ? ['male', 'female', 'other'] : [newPrefs.showMe.toLowerCase()],
            ageRange: { min: newPrefs.ageMin, max: newPrefs.ageMax },
            maxDistance: newPrefs.distance,
            photosOnly: newPrefs.photosOnly,
            verifiedOnly: newPrefs.verifiedOnly
        }
    };
    await updateProfile(payload);
  };

  const Slider = ({ label, name, min, max, unit }) => (
    <div style={{ padding: '20px 0', borderBottom: '1px solid var(--glass-border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
        <span>{label}</span>
        <span style={{ color: 'var(--primary)' }}>{prefs[name]} {unit}</span>
      </div>
      <input 
        type="range" min={min} max={max} 
        value={prefs[name]} 
        onChange={(e) => handleUpdate(name, parseInt(e.target.value))}
        style={{ width: '100%' }}
      />
    </div>
  );

  const Selection = ({ icon, label, name, options }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
      <div style={{ color: 'var(--primary)' }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <p style={{ fontWeight: 500 }}>{label}</p>
      </div>
      <select 
        value={prefs[name]} 
        onChange={(e) => handleUpdate(name, e.target.value)}
        style={{ background: 'var(--dark-card)', color: 'white', border: 'none', padding: '5px' }}
      >
        {options.map(opt => <option key={opt}>{opt}</option>)}
      </select>
    </div>
  );

  return (
    <div className="settings-page" style={{ height: '100vh', maxWidth: '500px', margin: '0 auto', background: 'var(--dark-bg)', color: 'white', overflowY: 'auto' }}>
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', borderBottom: '1px solid var(--glass-border)', position: 'sticky', top: 0, background: 'var(--dark-bg)', zIndex: 10 }}>
        <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
        <h2 className="text-gradient">Preferences</h2>
      </div>

      <div style={{ padding: '20px' }}>
        {/* 1: Show Me */}
        <Selection icon={<Users size={20}/>} label="Show Me" name="showMe" options={['Male', 'Female', 'Everyone']} />
        
        {/* 2, 3: Age Range */}
        <Slider label="Minimum Age" name="ageMin" min={18} max={50} unit="yrs" />
        <Slider label="Maximum Age" name="ageMax" min={18} max={100} unit="yrs" />
        
        {/* 4: Distance */}
        <Slider label="Maximum Distance" name="distance" min={1} max={160} unit="km" />
        
        {/* 5: Photos Only */}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
          <div style={{ display: 'flex', gap: '15px' }}>
            <Camera size={20} color="var(--primary)" />
            <span>Show Only People with Photos</span>
          </div>
          <input type="checkbox" checked={prefs.photosOnly} onChange={(e) => handleUpdate('photosOnly', e.target.checked)} />
        </div>

        {/* 6: Verified Only */}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
          <div style={{ display: 'flex', gap: '15px' }}>
            <CheckCircle size={20} color="var(--primary)" />
            <span>Verified Profiles Only</span>
          </div>
          <input type="checkbox" checked={prefs.verifiedOnly} onChange={(e) => handleUpdate('verifiedOnly', e.target.checked)} />
        </div>

        {/* 7: Height */}
        <Slider label="Preferred Height" name="height" min={140} max={220} unit="cm" />

        {/* 8: Zodiac */}
        <Selection icon={<Star size={20}/>} label="Zodiac Signs" name="zodiac" options={['Any', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo']} />

        {/* 9: Language */}
        <Selection icon={<Languages size={20}/>} label="Languages" name="language" options={['English', 'Hindi', 'Spanish', 'French']} />

        {/* 10: Habits */}
        <Selection icon={<Wine size={20}/>} label="Drinking/Smoking" name="habits" options={['Any', 'Never', 'Socially', 'Frequently']} />

        {/* 11: Education */}
        <Selection icon={<GraduationCap size={20}/>} label="Education" name="education" options={['Any', 'Undergrad', 'Graduate', 'Postgrad']} />

        {/* 12: Relationship Goals */}
        <Selection icon={<Target size={20}/>} label="Looking for" name="goal" options={['Long-term', 'Short-term', 'Friends', 'Not sure']} />

        <button className="btn-primary" style={{ width: '100%', marginTop: '30px', padding: '15px' }} onClick={() => alert("Discovery preferences updated!")}>
          Reset All Filters
        </button>
      </div>
    </div>
  );
};

export default PreferencesSettings;
