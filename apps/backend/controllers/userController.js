const User = require('../models/User');
const Like = require('../models/Like');
const Match = require('../models/Match');
const View = require('../models/View');

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const likesReceived = await Like.countDocuments({ toUser: req.user.id, type: { $in: ['like', 'superlike'] } });
    const matchesCount = await Match.countDocuments({ users: req.user.id });
    const viewsCount = await View.countDocuments({ viewed: req.user.id });

    const userObj = user.toObject();
    userObj.stats = {
        likes: likesReceived,
        matches: matchesCount,
        views: viewsCount
    };

    res.json(userObj);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Record View
    if (req.user.id !== req.params.id) {
        await View.findOneAndUpdate(
            { viewer: req.user.id, viewed: req.params.id },
            {},
            { upsert: true, new: true }
        );
        await User.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    }

    if (user.settings.privacy.isPrivate) {
        return res.json({
            name: user.name,
            age: user.age,
            isPrivate: true,
            photo: user.photos[0] || null
        });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getLikesReceived = async (req, res) => {
    try {
        const likes = await Like.find({ 
            toUser: req.user.id, 
            type: { $in: ['like', 'superlike'] } 
        }).populate('fromUser', 'name photos bio age');
        
        res.json(likes.map(l => ({
            ...l.fromUser.toObject(),
            likeType: l.type,
            likedAt: l.createdAt
        })));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getProfileViews = async (req, res) => {
    try {
        const views = await View.find({ viewed: req.user.id })
            .populate('viewer', 'name photos bio age')
            .sort({ updatedAt: -1 });
            
        res.json(views.map(v => ({
            ...v.viewer.toObject(),
            viewedAt: v.updatedAt
        })));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.updateProfile = async (req, res) => {
  try {
    const updateFields = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Handle deep updates safely
    Object.keys(updateFields).forEach(key => {
        if (key !== '_id' && key !== 'email' && key !== 'password') {
            user[key] = updateFields[key];
        }
    });

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { category, settings } = req.body; // category: privacy, notifications, location
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.settings[category]) {
        user.settings[category] = { ...user.settings[category].toObject(), ...settings };
        await user.save();
        res.json(user.settings[category]);
    } else {
        res.status(400).json({ message: 'Invalid settings category' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.blockUser = async (req, res) => {
  try {
    const { blockId } = req.body;
    const user = await User.findById(req.user.id);
    if (!user.blockedUsers.includes(blockId)) {
        user.blockedUsers.push(blockId);
        await user.save();
    }
    res.json({ message: 'User blocked' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { longitude, latitude } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.location = {
      type: 'Point',
      coordinates: [longitude, latitude]
    };
    user.lastActive = Date.now();
    user.onlineStatus = true;

    await user.save();
    res.json({ message: 'Location updated successfully', location: user.location });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getNearbyUsers = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.location) {
      return res.status(400).json({ message: 'Current user location not found' });
    }

    const swipedUsers = await Like.find({ fromUser: user._id }).distinct('toUser');
    const excludedIds = [user._id, ...user.blockedUsers, ...swipedUsers];

    const { coordinates } = user.location;
    const { maxDistance, gender, ageRange, verifiedOnly, photosOnly } = user.preferences;

    const query = {
      _id: { $nin: excludedIds },
      blockedUsers: { $ne: user._id },
      'settings.privacy.visibility': 'Everyone',
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates },
          $maxDistance: (maxDistance || 50) * 1000
        }
      },
      age: { $gte: ageRange.min, $lte: ageRange.max }
    };

    if (gender && gender.length > 0) {
      query.gender = { $in: gender };
    }
    
    if (verifiedOnly) {
        query.verificationStatus = 'verified';
    }
    
    if (photosOnly) {
        query.photos = { $exists: true, $not: { $size: 0 } };
    }

    const nearbyUsers = await User.find(query).limit(50).select('-password');
    res.json(nearbyUsers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
