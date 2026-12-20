// Fills the local database with demo data. Safe to run again: it only replaces
// records that belong to the demo accounts below.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Item from '../src/models/Item.js';
import Claim from '../src/models/Claim.js';

const DEMO_PASSWORD = 'demo-pass-123';
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const people = [
  { name: 'Asha', email: 'asha@example.com' },
  { name: 'Ravi', email: 'ravi@example.com' },
  { name: 'Meera', email: 'meera@example.com' },
];

// [poster, type, title, category, location, days ago, description]
const posts = [
  [0, 'found', 'Black scientific calculator', 'Electronics', 'Lab 2', 1, 'Casio calculator left on the corner desk after the afternoon session.'],
  [0, 'lost', 'Student ID card', 'ID & Cards', 'Canteen', 2, 'Blue lanyard attached. I last had it while paying at the counter.'],
  [1, 'found', 'Bunch of keys', 'Keys', 'Parking area', 3, 'Three keys on a red keychain, found near the two-wheeler parking.'],
  [1, 'lost', 'Data Structures textbook', 'Books', 'Library', 4, 'Has notes in the margins and a bookmark in the trees chapter.'],
  [2, 'found', 'Grey hoodie', 'Clothing', 'Auditorium', 5, 'Medium size, left on a chair in the third row.'],
  [2, 'lost', 'Wireless earbuds', 'Electronics', 'Seminar hall', 6, 'White charging case with a small scratch on the lid.'],
  [0, 'found', 'Steel water bottle', 'Other', 'Sports ground', 8, 'Silver bottle with a mountain sticker.'],
];

// [item index, claimant, status, message]
const claims = [
  [0, 1, 'pending', 'It has my initials scratched on the back cover.'],
  [0, 2, 'pending', 'The battery cover is held on with a strip of tape.'],
  [2, 0, 'pending', 'The smallest key opens my cycle lock and has a green dot.'],
  [6, 2, 'approved', 'The sticker shows a mountain peak and the cap is dented.'],
];

if (!process.env.MONGO_URI) throw new Error('MONGO_URI must be set in server/.env');
await mongoose.connect(process.env.MONGO_URI);

const emails = people.map((person) => person.email);
const oldUsers = await User.find({ email: { $in: emails } });
const oldItems = await Item.find({ postedBy: { $in: oldUsers } });
await Claim.deleteMany({ $or: [{ item: { $in: oldItems } }, { claimant: { $in: oldUsers } }] });
await Item.deleteMany({ postedBy: { $in: oldUsers } });
await User.deleteMany({ email: { $in: emails } });

const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
const users = await User.create(people.map((person) => ({ ...person, passwordHash })));

const items = await Item.create(
  posts.map(([poster, type, title, category, location, days, description]) => ({
    postedBy: users[poster]._id,
    type,
    title,
    category,
    location,
    date: daysAgo(days),
    description,
  }))
);

for (const [index, claimant, status, message] of claims) {
  await Claim.create({ item: items[index]._id, claimant: users[claimant]._id, status, message });
  if (status === 'approved') await Item.updateOne({ _id: items[index]._id }, { status: 'returned' });
}

console.log(`Added ${users.length} users, ${items.length} items and ${claims.length} claims.`);
console.log(`Log in with ${emails.join(', ')}. The password is DEMO_PASSWORD in scripts/seed.js.`);
await mongoose.disconnect();
