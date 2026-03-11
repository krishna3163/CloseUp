const Like = require('../models/Like');
const Match = require('../models/Match');
const User = require('../models/User');

exports.handleLike = async (req, res) => {
  try {
    const { toUserId, type } = req.body; // type: 'like', 'dislike', 'superlike'
    const fromUserId = req.user.id;

    if (fromUserId === toUserId) {
      return res.status(400).json({ message: "You cannot like yourself" });
    }

    // Check if either user has blocked the other
    const users = await User.find({ _id: { $in: [fromUserId, toUserId] } });
    const fromUser = users.find(u => u._id.toString() === fromUserId);
    const toUser = users.find(u => u._id.toString() === toUserId);

    if (fromUser.blockedUsers.includes(toUserId) || toUser.blockedUsers.includes(fromUserId)) {
      return res.status(403).json({ message: "Action blocked by privacy settings" });
    }

    // Upsert the like/dislike/superlike
    const like = await Like.findOneAndUpdate(
      { fromUser: fromUserId, toUser: toUserId },
      { type },
      { upsert: true, new: true }
    );

    let isMatch = false;
    if (type === 'like' || type === 'superlike') {
      // Check if the other user liked us back (normal like or superlike)
      const reciprocalLike = await Like.findOne({
        fromUser: toUserId,
        toUser: fromUserId,
        type: { $in: ['like', 'superlike'] }
      });

      if (reciprocalLike) {
        isMatch = true;
        // Create a new Match if it doesn't exist
        const matchExists = await Match.findOne({
          users: { $all: [fromUserId, toUserId] }
        });

        if (!matchExists) {
          const newMatch = new Match({
            users: [fromUserId, toUserId],
            matchType: type === 'superlike' || reciprocalLike.type === 'superlike' ? 'super' : 'normal'
          });
          await newMatch.save();
        }
      }
    }

    res.json({ 
        message: type === 'dislike' ? 'Disliked' : (type === 'superlike' ? 'Super Liked!' : 'Liked'), 
        isMatch 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMatches = async (req, res) => {
  try {
    const matches = await Match.find({
      users: req.user.id
    })
    .populate('users', 'name photos bio')
    .sort({ updatedAt: -1 });

    // Filter out the current user from the users array in each match object for the response
    const formattedMatches = matches.map(match => {
      const otherUser = match.users.find(u => u._id.toString() !== req.user.id);
      return {
        id: match._id,
        user: otherUser,
        lastMessage: match.lastMessage,
        createdAt: match.createdAt
      };
    });

    res.json(formattedMatches);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
