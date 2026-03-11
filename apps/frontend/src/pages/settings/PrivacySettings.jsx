import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Shield, EyeOff, Lock, UserX, Download, Trash2, Smartphone, Facebook, AlertCircle } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

const PrivacySettings = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const updateSettings = useAuthStore(state => state.updateSettings);

  const [settings, setSettings] = useState({
    incognito: user?.settings?.privacy?.isPrivate ?? false,
    hideOnline: user?.settings?.privacy?.hideOnline ?? false,
    readReceipts: true,
    visibility: user?.settings?.privacy?.visibility || 'Everyone',
    blockScreenshots: user?.settings?.privacy?.blockScreenshots ?? false,
    personalizedAds: false,
    facebookHide: user?.settings?.privacy?.facebookHide ?? false,
    anonymousFeedback: false,
    twoFactor: false
  });

  const handleToggle = async (name, value) => {
    setSettings(prev => ({ ...prev, [name]: value }));
    const dbKey = (name === 'incognito') ? 'isPrivate' : name;
    await updateSettings('privacy', { [dbKey]: value });
  };

  const Toggle = ({ icon, label, name, desc }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
      <div style={{ color: 'var(--primary)' }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <p style={{ fontWeight: 500 }}>{label}</p>
        <p style={{ fontSize: '12px', color: 'var(--dim-text)' }}>{desc}</p>
      </div>
      <input 
        type="checkbox" 
        checked={settings[name]} 
        onChange={(e) => handleToggle(name, e.target.checked)}
        style={{ width: '40px', height: '20px', cursor: 'pointer' }}
      />
    </div>
  );

  return (
    <div className="settings-page" style={{ height: '100vh', maxWidth: '500px', margin: '0 auto', background: 'var(--dark-bg)', color: 'white', overflowY: 'auto' }}>
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', borderBottom: '1px solid var(--glass-border)', position: 'sticky', top: 0, background: 'var(--dark-bg)', zIndex: 10 }}>
        <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
        <h2 className="text-gradient">Privacy & Safety</h2>
      </div>

      <div style={{ padding: '20px' }}>
        {/* 1: Incognito */}
        <Toggle icon={<EyeOff size={20}/>} label="Incognito Mode" name="incognito" desc="Only people you like can see your profile" />
        
        {/* 2: Online Status */}
        <Toggle icon={<Smartphone size={20}/>} label="Show Online Status" name="hideOnline" desc="Others can see when you're active" />
        
        {/* 3: Read Receipts */}
        <Toggle icon={<EyeOff size={20}/>} label="Read Receipts" name="readReceipts" desc="Let others know when you've read messages" />
        
        {/* 4: Visibility */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
          <div style={{ color: 'var(--primary)' }}><Lock size={20}/></div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 500 }}>Profile Visibility</p>
            <p style={{ fontSize: '12px', color: 'var(--dim-text)' }}>Currently set to {settings.visibility}</p>
          </div>
          <select value={settings.visibility} onChange={(e) => handleToggle('visibility', e.target.value)} style={{ background: 'var(--dark-card)', color: 'white', border: 'none', padding: '5px' }}>
            <option>Everyone</option>
            <option>Matches</option>
            <option>Hidden</option>
          </select>
        </div>

        {/* 5: Block Screenshots */}
        <Toggle icon={<Shield size={20}/>} label="Block Screenshots" name="blockScreenshots" desc="Prevent recording of your profile" />
        
        {/* 6: Ads */}
        <Toggle icon={<Shield size={20}/>} label="Personalized Ads" name="personalizedAds" desc="Use your data for relevant ads" />
        
        {/* 7: Download Data */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 0', borderBottom: '1px solid var(--glass-border)', cursor: 'pointer' }} onClick={() => alert("Data request submitted")}>
          <div style={{ color: 'var(--primary)' }}><Download size={20}/></div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 500 }}>Download My Data</p>
            <p style={{ fontSize: '12px', color: 'var(--dim-text)' }}>Get a copy of your personal data</p>
          </div>
        </div>

        {/* 8: Block List */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 0', borderBottom: '1px solid var(--glass-border)', cursor: 'pointer' }} onClick={() => alert("Block list empty")}>
          <div style={{ color: 'var(--primary)' }}><UserX size={20}/></div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 500 }}>Blocked Accounts</p>
            <p style={{ fontSize: '12px', color: 'var(--dim-text)' }}>Manage users you've blocked</p>
          </div>
        </div>

        {/* 9: FB Hide */}
        <Toggle icon={<Facebook size={20}/>} label="Hide from FB Friends" name="facebookHide" desc="Don't show my profile to people I know" />
        
        {/* 10: Anonymous Feedback */}
        <Toggle icon={<Shield size={20}/>} label="Anonymous Feedback" name="anonymousFeedback" desc="Send feedback without revealing identity" />
        
        {/* 11: 2FA */}
        <Toggle icon={<Lock size={20}/>} label="Two-Factor Auth" name="twoFactor" desc="Add extra security to your account" />
        
        {/* 12: Delete */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 0', cursor: 'pointer' }} onClick={() => confirm("Are you sure you want to delete your account?")}>
          <div style={{ color: '#FF5C5C' }}><Trash2 size={20}/></div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 500, color: '#FF5C5C' }}>Delete Account</p>
            <p style={{ fontSize: '12px', color: 'var(--dim-text)' }}>Permanently remove all your data</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '20px', padding: '15px', background: 'rgba(255, 75, 110, 0.1)', borderRadius: '12px' }}>
          <AlertCircle size={20} color="var(--primary)" />
          <p style={{ fontSize: '12px' }}>Your safety is our priority. Visit our Safety Center for more tips.</p>
        </div>
      </div>
    </div>
  );
};

export default PrivacySettings;
