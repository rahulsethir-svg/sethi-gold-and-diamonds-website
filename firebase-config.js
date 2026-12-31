// Paste your Firebase web app config here (Firebase console > Project settings > Your apps > Web app).
// Until you do, the website runs in demo mode (no OTP, admin saves only in your own browser).
window.SETHI_FIREBASE_CONFIG = {
   apiKey: "AIzaSyDAu0BB43WKytSLZGIxOa-P63wNA21PbO4",
  authDomain: "sethigoldanddiamonds.firebaseapp.com",
  projectId: "sethigoldanddiamonds",
  storageBucket: "sethigoldanddiamonds.firebasestorage.app",
  messagingSenderId: "382456866689",
  appId: "1:382456866689:web:03f6a71218f4a34cd22a80",
  measurementId: "G-GKKRL3LJVY"
};

// Set to true ONLY after you turn on Firebase Storage (needs the Blaze plan).
// true  = photos, 360 frames and VIDEO FILES are uploaded to Firebase Storage (faster site, video upload works)
// false = photos are kept inside the database (free plan); videos must be a YouTube/.mp4 link
window.SETHI_USE_STORAGE = false;
