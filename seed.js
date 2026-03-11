const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'apps/backend/.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./apps/backend/models/User');

const femaleNames = ['Ananya', 'Diya', 'Saanvi', 'Ishani', 'Myra', 'Kavya', 'Anika', 'Aavya', 'Sneha', 'Priya', 'Neha', 'Aditi', 'Pooja', 'Swati', 'Sangeeta', 'Meera', 'Rekha', 'Geeta', 'Nisha', 'Tara'];
const maleNames = ['Aarav', 'Vihaan', 'Vivaan', 'Advait', 'Arjun', 'Reyansh', 'Krishna', 'Ishaan', 'Kabir', 'Rohan', 'Rahul', 'Amit', 'Siddharth', 'Vikram', 'Abhishek', 'Manish', 'Rajesh', 'Suresh', 'Deepak', 'Vijay'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Malhotra', 'Kapoor', 'Khanna', 'Reddy', 'Patel', 'Iyer', 'Nair', 'Singh', 'Kumar', 'Joshi', 'Mehta', 'Shah', 'Agarwal', 'Bansal', 'Mishra', 'Trivedi', 'Pandey'];

const femalePhotos = [
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500",
    "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500",
    "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=500",
    "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=500"
];

const malePhotos = [
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500",
    "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=500",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500",
    "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=500",
    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500"
];

const bios = [
    "Life is better when you're laughing. Adventure seeker!",
    "Music is my escape. Coffee is my fuel.",
    "Travel enthusiast. 50+ countries and counting.",
    "Fitness freak. Professional procrastinator.",
    "Art and literature lover. Searching for my muse.",
    "Always looking for the next big food adventure.",
    "Techie by day, dreamer by night."
];

const cities = [
    { name: 'Lucknow', coords: [80.9462, 26.8467] },
    { name: 'Mumbai', coords: [72.8777, 19.0760] },
    { name: 'Delhi', coords: [77.1025, 28.7041] },
    { name: 'Bangalore', coords: [77.5946, 12.9716] }
];

async function seed() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    await mongoose.connect(mongoUri);
    console.log('Connected to Atlas for Clean Seeding...');

    // Option: Clear existing users except maybe your test account if you want, 
    // but better to start fresh with real data.
    // await User.deleteMany({ email: { $ne: 'test@example.com' } }); 

    const passwordHash = await bcrypt.hash('Password123', 10);
    const usersToCreate = [];

    for (let i = 0; i < 100; i++) {
        const gender = Math.random() > 0.5 ? 'female' : 'male';
        const firstName = gender === 'female' ? femaleNames[i % femaleNames.length] : maleNames[i % maleNames.length];
        const lastName = lastNames[i % lastNames.length];
        const city = cities[i % cities.length];
        
        usersToCreate.push({
            name: `${firstName} ${lastName}`,
            email: `user${i}@tinder.in`,
            password: passwordHash,
            age: Math.floor(Math.random() * (35 - 19 + 1)) + 19,
            gender: gender,
            bio: bios[i % bios.length],
            jobTitle: i % 2 === 0 ? 'Software Engineer' : 'Product Designer',
            school: 'IIT ' + city.name,
            photos: [ gender === 'female' ? femalePhotos[i % femalePhotos.length] : malePhotos[i % malePhotos.length] ],
            interests: ['Music', 'Travel', 'Coding'].slice(0, Math.floor(Math.random() * 3) + 1),
            location: {
                type: 'Point',
                coordinates: [
                    city.coords[0] + (Math.random() - 0.5) * 0.2, // wide spread
                    city.coords[1] + (Math.random() - 0.5) * 0.2
                ]
            },
            verificationStatus: Math.random() > 0.3 ? 'verified' : 'unverified',
            settings: {
                privacy: { visibility: 'Everyone', isPrivate: false },
                notifications: { pushMaster: true, newMatch: true, newMessage: true, superLike: true }
            },
            preferences: {
                gender: gender === 'female' ? ['male'] : ['female'],
                ageRange: { min: 18, max: 45 },
                maxDistance: 200
            }
        });
    }

    await User.insertMany(usersToCreate);
    console.log('Successfully seeded 100 Real Indian Profiles!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
