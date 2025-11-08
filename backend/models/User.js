// NOTE: If you're using Firebase Auth only, you may not need this (but useful for extra profile data)
// This file is here for scalability reasons. To store more user data than just what Firebase offers
// you may need to connect to Firestore/RealtimeDB, or a different DB (like Mongo) if needed.

const userExample = {
  uid: '', // Firebase UID (main user ID)
  email: '',
  username: '', // Optionally set
  isAdmin: false,
  createdAt: new Date(),
  // etc
};

// Replace with a Firestore model, or use this as a type/reference
module.exports = userExample;
