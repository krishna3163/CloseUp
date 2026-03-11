const Booking = require('../models/Booking');

exports.createBooking = async (req, res) => {
  try {
    const { matchId, businessName, businessType, bookingDate, totalAmount } = req.body;
    const userId = req.user.id;

    const commissionAmount = totalAmount * 0.2; // 20% commission

    const booking = new Booking({
      user: userId,
      match: matchId,
      businessName,
      businessType,
      bookingDate,
      totalAmount,
      commissionAmount,
      status: 'confirmed' // Auto-confirm for MVP simulation
    });

    await booking.save();
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('match')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
