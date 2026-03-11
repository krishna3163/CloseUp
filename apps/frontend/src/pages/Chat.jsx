import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, ChevronLeft, Calendar } from 'lucide-react';
import io from 'socket.io-client';
import useAuthStore from '../store/useAuthStore';
import api from '../services/api';
import DatePlanner from '../components/DatePlanner';

const Chat = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [socket, setSocket] = useState(null);
  const [showPlanner, setShowPlanner] = useState(false);
  const scrollRef = useRef();

  useEffect(() => {
    const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    setSocket(newSocket);

    newSocket.emit('join', matchId);

    newSocket.on('message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    fetchMessages();

    return () => newSocket.close();
  }, [matchId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const { data } = await api.get(`/chat/messages/${matchId}`);
      setMessages(data);
    } catch (error) {
      console.error('Failed to fetch messages', error);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const messageData = {
      matchId,
      senderId: user._id,
      text
    };

    socket.emit('sendMessage', messageData);
    setText('');
  };

  return (
    <div style={{
      height: '100vh',
      maxWidth: '500px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--dark-bg)'
    }}>
      {/* Header */}
      <div style={{
        padding: '15px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--dark-card)',
        borderBottom: '1px solid var(--glass-border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <ChevronLeft onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--gradient)' }}></div>
            <h4 style={{ fontWeight: '600' }}>Chat</h4>
          </div>
        </div>
        <button 
          onClick={() => setShowPlanner(!showPlanner)}
          style={{ 
            background: 'none', 
            border: 'none', 
            color: showPlanner ? 'var(--primary)' : 'var(--dim-text)',
            cursor: 'pointer' 
          }}
        >
          <Calendar size={20} />
        </button>
      </div>

      {/* Date Planner Overlay */}
      {showPlanner && (
        <div style={{ padding: '0 20px' }}>
          <DatePlanner 
            matchId={matchId} 
            onBookingComplete={(booking) => {
              setShowPlanner(false);
              // Send a system message about the booking
              socket.emit('sendMessage', {
                matchId,
                senderId: user._id,
                text: `📅 Date booked at ${booking.businessName} for ${new Date(booking.bookingDate).toLocaleString()}!`
              });
            }} 
          />
        </div>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.map((msg, i) => {
          const isMe = msg.sender === user?._id;
          return (
            <div key={i} style={{
              alignSelf: isMe ? 'flex-end' : 'flex-start',
              maxWidth: '80%',
              padding: '12px 16px',
              borderRadius: isMe ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
              background: isMe ? 'var(--gradient)' : 'var(--glass)',
              color: 'white',
              fontSize: '15px',
              boxShadow: isMe ? '0 4px 10px var(--primary-glow)' : 'none'
            }}>
              {msg.text}
            </div>
          );
        })}
        <div ref={scrollRef}></div>
      </div>

      {/* Input */}
      <form onSubmit={handleSend} style={{
        padding: '20px',
        background: 'var(--dark-bg)',
        display: 'flex',
        gap: '10px'
      }}>
        <input 
          type="text" 
          value={text} 
          onChange={(e) => setText(e.target.value)} 
          placeholder="Type a message..."
          style={{ borderRadius: '25px', padding: '12px 20px' }}
        />
        <button type="submit" className="btn-primary" style={{
          width: '50px',
          height: '50px',
          padding: 0,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default Chat;
