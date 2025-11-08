const admin = require('firebase-admin');
// Make sure to initialize admin with a service account JSON key

// Login with Firebase (expects idToken from frontend)
exports.login = async (req, res) => {
  const { idToken } = req.body;

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    // You can fetch user data if needed:
    // const firebaseUser = await admin.auth().getUser(decodedToken.uid);
    res.json({ success: true, uid: decodedToken.uid, email: decodedToken.email });
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired token', error: err.message });
  }
};

// Example registration controller stub (expand as needed)
exports.register = async (req, res) => {
  res.json({ success: false, message: 'User registration not implemented.' });
};
