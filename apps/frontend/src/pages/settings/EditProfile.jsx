import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Camera, Plus, Trash2, Save } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

const EditProfile = () => {
  const user = useAuthStore(state => state.user);
  const updateProfile = useAuthStore(state => state.updateProfile);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [photos, setPhotos] = useState(user?.photos?.length > 0 ? [...user.photos, null].slice(0, 3) : [null, null, null]);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    age: user?.age || '',
    gender: user?.gender || 'male',
    jobTitle: user?.jobTitle || '',
    school: user?.school || '',
    hometown: user?.hometown || '',
    interests: user?.interests || [],
    instagram: user?.socialLinks?.instagram || '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setLoading(true);
    const success = await updateProfile({
        name: formData.name,
        bio: formData.bio,
        age: formData.age,
        gender: formData.gender,
        jobTitle: formData.jobTitle,
        school: formData.school,
        hometown: formData.hometown,
        interests: formData.interests,
        socialLinks: { instagram: formData.instagram }
    });
    setLoading(false);
    if (success) {
        alert('Profile Updated Successfully!');
        navigate('/profile');
    } else {
        alert('Failed to update profile');
    }
  };

  return (
    <div className="settings-page" style={{ height: '100vh', maxWidth: '500px', margin: '0 auto', background: 'var(--dark-bg)', overflowY: 'auto' }}>
      <div style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', position: 'sticky', top: 0, background: 'var(--dark-bg)', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
          <h2 className="text-gradient">Edit Profile</h2>
        </div>
        <Save onClick={handleSave} style={{ cursor: 'pointer', color: 'var(--primary)' }} />
      </div>

      <div style={{ padding: '20px' }}>
        {/* 1, 2, 3: Photos Management */}
        <p style={{ marginBottom: '15px', fontWeight: 'bold' }}>Profile Photos (3 slots)</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '30px' }}>
          {photos.map((photo, i) => (
            <div key={i} style={{ 
              aspectRatio: '2/3', 
              background: 'var(--dark-card)', 
              borderRadius: '12px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
              border: photo ? 'none' : '2px dashed var(--glass-border)'
            }}>
              {photo ? (
                <>
                  <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: '5px', right: '5px', background: 'rgba(0,0,0,0.5)', borderRadius: '50%', padding: '4px', cursor: 'pointer' }}>
                    <Trash2 size={14} color="white" onClick={() => {
                        const newPhotos = [...photos];
                        newPhotos[i] = null;
                        setPhotos(newPhotos);
                    }} />
                  </div>
                </>
              ) : (
                <Plus size={30} color="var(--dim-text)" style={{ cursor: 'pointer' }} onClick={() => {
                    const newPhotos = [...photos];
                    newPhotos[i] = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500';
                    setPhotos(newPhotos);
                    alert("Simulated Photo Upload");
                }} />
              )}
            </div>
          ))}
        </div>

        {/* 4: Display Name */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--dim-text)' }}>Display Name</label>
          <input name="name" value={formData.name} onChange={handleChange} />
        </div>

        {/* 5: Bio */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--dim-text)' }}>Bio</label>
          <textarea 
            name="bio" 
            value={formData.bio} 
            onChange={handleChange}
            style={{ 
              width: '100%', 
              background: 'var(--dark-card)', 
              border: '1px solid var(--glass-border)', 
              borderRadius: '12px', 
              padding: '12px', 
              color: 'white', 
              minHeight: '100px',
              fontFamily: 'inherit'
            }}
          />
        </div>

        {/* 6, 7: Age & Gender */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--dim-text)' }}>Age</label>
            <input name="age" type="number" value={formData.age} onChange={handleChange} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--dim-text)' }}>Gender</label>
            <select name="gender" value={formData.gender} onChange={handleChange} style={{ width: '100%', background: 'var(--dark-card)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '12px', color: 'white' }}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* 8: Interests */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--dim-text)' }}>Interests (Click to Add)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {formData.interests.map(bit => (
              <span key={bit} style={{ background: 'var(--primary)', padding: '5px 12px', borderRadius: '20px', fontSize: '12px' }}>{bit} x</span>
            ))}
            <button className="glass-card" style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '12px', border: 'none', color: 'white', cursor: 'pointer' }} onClick={() => alert("Added Yoga")}>+ Add</button>
          </div>
        </div>

        {/* 9: Job Title */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--dim-text)' }}>Job Title</label>
          <input name="jobTitle" value={formData.jobTitle} onChange={handleChange} />
        </div>

        {/* 10: School */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--dim-text)' }}>School/University</label>
          <input name="school" value={formData.school} onChange={handleChange} />
        </div>

        {/* 11: Hometown */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--dim-text)' }}>Hometown</label>
          <input name="hometown" value={formData.hometown} onChange={handleChange} />
        </div>

        {/* 12: Social Links */}
        <div style={{ marginBottom: '40px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--dim-text)' }}>Connect Instagram</label>
          <input name="instagram" value={formData.instagram} onChange={handleChange} />
          <button className="btn-primary" style={{ marginTop: '10px', width: '100%', padding: '10px' }} onClick={handleSave}>Update All Settings</button>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
