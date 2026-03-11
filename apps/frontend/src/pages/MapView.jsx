import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ChevronLeft, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapView = () => {
  const navigate = useNavigate();
  const [position, setPosition] = useState([19.0760, 72.8777]); // Default Mumbai
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get current location
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setPosition([latitude, longitude]);
        fetchNearby(latitude, longitude);
      },
      (err) => {
        console.error(err);
        fetchNearby(position[0], position[1]);
      }
    );
  }, []);

  const fetchNearby = async (lat, lng) => {
    try {
      const { data } = await api.get('/users/nearby');
      // Format data for Leaflet [lat, lng]
      const formatted = data.map(u => ({
          ...u,
          pos: [u.location.coordinates[1], u.location.coordinates[0]]
      }));
      setNearbyUsers(formatted);
    } catch (error) {
      console.error('Failed to fetch nearby users', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ 
        padding: '15px 20px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        background: 'var(--dark-bg)',
        zIndex: 1000
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
          <h2 className="text-gradient" style={{ fontSize: '20px' }}>Nearby Map</h2>
        </div>
        <Filter size={20} style={{ color: 'var(--dim-text)' }} />
      </div>

      <div style={{ flex: 1, position: 'relative' }}>
        <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          {nearbyUsers.map(user => (
            <Marker key={user.id} position={user.pos}>
              <Popup>
                <div style={{ textAlign: 'center' }}>
                  <img src={user.photo} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                  <p style={{ margin: '5px 0 0', fontWeight: '600' }}>{user.name}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default MapView;
