require('dns').setDefaultResultOrder('ipv4first');
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const { Server } = require('socket.io');

const monitor = require('./middleware/monitor');

const app = express();

// Analytics Middleware
app.use(monitor.trackActivity);

// Security Middlewares
app.use(helmet());
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dating-app', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.get('/', (req, res) => {
  res.send('Dating App Backend API');
});

// Auth Routes
app.use('/api/auth', require('./routes/auth'));
// User & Location Routes
app.use('/api/users', require('./routes/users'));
// Match Routes
app.use('/api/match', require('./routes/matches'));
// Chat Routes
app.use('/api/chat', require('./routes/chat'));
// Booking Routes
app.use('/api/bookings', require('./routes/bookings'));

const Message = require('./models/Message');
const Match = require('./models/Match');

// Socket.io connection logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', (matchId) => {
    socket.join(matchId);
    console.log(`Socket ${socket.id} joined match ${matchId}`);
  });

  socket.on('sendMessage', async (data) => {
    const { matchId, senderId, receiverId, text } = data;
    try {
      const newMessage = new Message({
        match: matchId,
        sender: senderId,
        receiver: receiverId,
        text
      });
      await newMessage.save();

      // Update last message in Match
      await Match.findByIdAndUpdate(matchId, { lastMessage: newMessage._id });

      // Emit to everybody in the match room
      io.to(matchId).emit('message', newMessage);
    } catch (error) {
      console.error('Socket error:', error);
    }
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error Handling Middleware
app.use(monitor.logError);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
