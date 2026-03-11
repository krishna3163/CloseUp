import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Bell, MessageSquare, Heart, Info, Mail, Phone, Volume2, Moon, Sparkles } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

const NotificationsSettings = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const updateSettings = useAuthStore(state => state.updateSettings);

  const [settings, setSettings] = useState({
    pushMaster: user?.settings?.notifications?.pushMaster ?? true,
    newMatch: user?.settings?.notifications?.newMatch ?? true,
    newMessage: user?.settings?.notifications?.newMessage ?? true,
    superLike: user?.settings?.notifications?.superLike ?? true,
    profileView: user?.settings?.notifications?.profileView ?? false,
    appUpdates: true,
    emailAlerts: true,
    smsAlerts: false,
    marketing: false,
    sounds: true,
    vibration: true,
    quietHours: false
  });

  const handleToggle = async (name, value) => {
    setSettings(prev => ({ ...prev, [name]: value }));
    // Only real backend categories are synced
    if (['pushMaster', 'newMatch', 'newMessage', 'superLike', 'profileView'].includes(name)) {
        await updateSettings('notifications', { [name]: value });
    }
  };

  const Toggle = ({ icon, label, name, desc }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 0', borderBottom: '1px solid var(--glass-border)' }}>
      <div style={{ color: 'var(--primary)' }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <p style={{ fontWeight: 500 }}>{label}</p>
        {desc && <p style={{ fontSize: '12px', color: 'var(--dim-text)' }}>{desc}</p>}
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
        <h2 className="text-gradient">Notifications</h2>
      </div>

      <div style={{ padding: '20px' }}>
        {/* 1: Master Push */}
        <Toggle icon={<Bell size={20}/>} label="Push Notifications" name="pushMaster" desc="Enable or disable all app notifications" />
        
        {/* 2: New Match */}
        <Toggle icon={<Heart size={20}/>} label="New Matches" name="newMatch" desc="Notify when you get a new match" />
        
        {/* 3: New Message */}
        <Toggle icon={<MessageSquare size={20}/>} label="Messages" name="newMessage" desc="Notify when you receive a chat message" />
        
        {/* 4: Super Like */}
        <Toggle icon={<Sparkles size={20}/>} label="Super Likes" name="superLike" desc="Notify when someone super likes you" />
        
        {/* 5: Profile View */}
        <Toggle icon={<Info size={20}/>} label="Profile Views" name="profileView" desc="See who viewed your profile" />
        
        {/* 6: App Updates */}
        <Toggle icon={<Info size={20}/>} label="App Updates" name="appUpdates" desc="Get notified about new features" />
        
        {/* 7: Email */}
        <Toggle icon={<Mail size={20}/>} label="Email Notifications" name="emailAlerts" desc="Receive updates via email" />
        
        {/* 8: SMS */}
        <Toggle icon={<Phone size={20}/>} label="SMS Notifications" name="smsAlerts" desc="Get important alerts via text" />
        
        {/* 9: Marketing */}
        <Toggle icon={<Sparkles size={20}/>} label="Offers & Promo" name="marketing" desc="Deals from our partners" />
        
        {/* 10: Sounds */}
        <Toggle icon={<Volume2 size={20}/>} label="In-App Sounds" name="sounds" />
        
        {/* 11: Vibration */}
        <Toggle icon={<Volume2 size={20}/>} label="Vibrate" name="vibration" />
        
        {/* 12: Quiet Hours */}
        <Toggle icon={<Moon size={20}/>} label="Quiet Hours" name="quietHours" desc="Pause notifications during sleep" />

        <button className="btn-primary" style={{ width: '100%', marginTop: '30px', padding: '15px' }} onClick={() => alert("Notification settings saved!")}>
          Save Preferences
        </button>
      </div>
    </div>
  );
};

export default NotificationsSettings;
