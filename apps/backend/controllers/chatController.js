const Message = require('../models/Message');
const Match = require('../models/Match');

exports.getMessages = async (req, res) => {
  try {
    const { matchId } = req.params;
    
    // Security check: Verify user is part of the match
    const match = await Match.findById(matchId);
    if (!match) return res.status(404).json({ message: 'Match not found' });
    
    if (!match.users.includes(req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const messages = await Message.find({ match: matchId })
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
