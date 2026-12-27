const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Utilisateur = require('../models/Utilisateur');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/green-tunisia';

const TEST_ACCOUNTS = [
  {
    nom: 'Admin',
    prenom: 'Ghars',
    email: 'admin@ghars.tn',
    motDePassePlain: 'Admin123!',
    telephone: '+216 71 000 001',
    role: 'admin',
    affiliation: 'independent',
    associationName: '',
    activites: ['PLANTER', 'WATERER', 'MONEY_DONOR'],
    preferencesParticipation: { planter: true, arroser: true, donner: true, evenements: true },
    emailVerified: true,
    actif: true,
  },
  {
    nom: 'Ben Amor',
    prenom: 'Yassine',
    email: 'yassine@greentunisia.tn',
    motDePassePlain: 'Volunteer123!',
    telephone: '+216 98 111 222',
    role: 'membre',
    affiliation: 'association',
    associationName: 'Association Soli & Green',
    activites: ['PLANTER', 'WATERER', 'MONEY_DONOR'],
    preferencesParticipation: { planter: true, arroser: true, donner: true, evenements: true },
    emailVerified: true,
    actif: true,
  },
  {
    nom: 'Bouazizi',
    prenom: 'Syrine',
    email: 'syrine@greentunisia.tn',
    motDePassePlain: 'Volunteer123!',
    telephone: '+216 98 333 444',
    role: 'membre',
    affiliation: 'independent',
    associationName: '',
    activites: ['PLANTER', 'WATERER'],
    preferencesParticipation: { planter: true, arroser: true, donner: false, evenements: true },
    emailVerified: true,
    actif: true,
  },
  {
    nom: 'Dridi',
    prenom: 'Karim',
    email: 'karim@greentunisia.tn',
    motDePassePlain: 'Volunteer123!',
    telephone: '+216 98 555 666',
    role: 'membre',
    affiliation: 'association',
    associationName: 'Tounes Clean Movement',
    activites: ['MONEY_DONOR'],
    preferencesParticipation: { planter: false, arroser: false, donner: true, evenements: true },
    emailVerified: true,
    actif: true,
  },
];

async function run() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    for (const acc of TEST_ACCOUNTS) {
      const { motDePassePlain, ...rest } = acc;
      const motDePasse = await bcrypt.hash(motDePassePlain, 10);

      const existing = await Utilisateur.findOne({ email: acc.email });
      if (existing) {
        await Utilisateur.updateOne(
          { email: acc.email },
          { $set: { ...rest, motDePasse } }
        );
        console.log(`Updated test account: ${acc.email} (${acc.role})`);
      } else {
        await Utilisateur.create({ ...rest, motDePasse });
        console.log(`Created test account: ${acc.email} (${acc.role})`);
      }
    }

    console.log('All test accounts saved successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error creating test accounts:', err);
    process.exit(1);
  }
}

run();
