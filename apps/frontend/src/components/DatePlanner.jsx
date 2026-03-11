import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Utensils, Coffee, Moon, Calendar, Check } from 'lucide-react';
import api from '../services/api';

const DatePlanner = ({ matchId, onBookingComplete }) => {
  const [step, setStep] = useState(1);
  const [bookingData, setBookingData] = useState({
    businessType: 'restaurant',
    businessName: '',
    date: '',
    time: '',
    price: 1500
  });

  const businesses = {
    restaurant: [
      { name: 'Sky Lounge', price: 2500, rating: 4.8 },
      { name: 'The Bistro', price: 1200, rating: 4.5 },
      { name: 'Garden Cafe', price: 800, rating: 4.2 }
    ],
    cafe: [
      { name: 'Coffee House', price: 500, rating: 4.4 },
      { name: 'Brew & Bake', price: 600, rating: 4.6 }
    ],
    hotel: [
      { name: 'Grand Plaza', price: 5000, rating: 4.9 },
      { name: 'Ocean View', price: 4000, rating: 4.7 }
    ]
  };

  const handleBook = async () => {
    try {
      const response = await api.post('/bookings', {
        matchId,
        businessName: bookingData.businessName,
        businessType: bookingData.businessType,
        bookingDate: new Date(`${bookingData.date}T${bookingData.time}`),
        totalAmount: bookingData.price
      });
      onBookingComplete(response.data);
    } catch (error) {
      console.error('Booking failed', error);
      alert('Failed to book date. Please try again.');
    }
  };

  return (
    <div className="glass-card" style={{ padding: '20px', marginTop: '15px' }}>
      <h4 style={{ marginBottom: '15px', color: 'var(--primary)' }}>Planning a Date?</h4>
      
      {step === 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-around', gap: '10px' }}>
          <button onClick={() => { setBookingData({...bookingData, businessType: 'restaurant'}); setStep(2); }} style={typeBtnStyle}>
            <Utensils size={20} /> <span style={{fontSize: '12px'}}>Dinner</span>
          </button>
          <button onClick={() => { setBookingData({...bookingData, businessType: 'cafe'}); setStep(2); }} style={typeBtnStyle}>
            <Coffee size={20} /> <span style={{fontSize: '12px'}}>Coffee</span>
          </button>
          <button onClick={() => { setBookingData({...bookingData, businessType: 'hotel'}); setStep(2); }} style={typeBtnStyle}>
            <Moon size={20} /> <span style={{fontSize: '12px'}}>Stay</span>
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <p style={{ fontSize: '14px', marginBottom: '10px' }}>Select a {bookingData.businessType}:</p>
          {businesses[bookingData.businessType].map(b => (
            <div key={b.name} onClick={() => { setBookingData({...bookingData, businessName: b.name, price: b.price}); setStep(3); }} style={itemStyle}>
              <span>{b.name}</span>
              <span style={{ color: 'var(--dim-text)' }}>₹{b.price}</span>
            </div>
          ))}
          <button onClick={() => setStep(1)} style={backBtnStyle}>Back</button>
        </div>
      )}

      {step === 3 && (
        <div>
          <div style={{ marginBottom: '10px' }}>
            <label style={{ fontSize: '12px', display: 'block' }}>Date</label>
            <input type="date" onChange={(e) => setBookingData({...bookingData, date: e.target.value})} />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ fontSize: '12px', display: 'block' }}>Time</label>
            <input type="time" onChange={(e) => setBookingData({...bookingData, time: e.target.value})} />
          </div>
          <button className="btn-primary" style={{ width: '100%' }} onClick={handleBook}>
            Confirm Booking
          </button>
          <button onClick={() => setStep(2)} style={backBtnStyle}>Back</button>
        </div>
      )}
    </div>
  );
};

const typeBtnStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '5px',
  padding: '10px',
  background: 'var(--dark-card)',
  border: '1px solid var(--glass-border)',
  borderRadius: '12px',
  color: 'white',
  cursor: 'pointer'
};

const itemStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '10px',
  background: 'rgba(255,255,255,0.05)',
  borderRadius: '8px',
  marginBottom: '8px',
  cursor: 'pointer'
};

const backBtnStyle = {
  background: 'none',
  border: 'none',
  color: 'var(--dim-text)',
  fontSize: '12px',
  marginTop: '10px',
  cursor: 'pointer'
};

export default DatePlanner;
