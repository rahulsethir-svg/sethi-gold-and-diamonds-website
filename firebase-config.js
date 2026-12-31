// Paste your Firebase web app config here (Firebase console > Project settings > Your apps > Web app).
// Until you do, the website runs in demo mode (no OTP, admin saves only in your own browser).
window.SETHI_FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_WEB_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Set to true ONLY after you turn on Firebase Storage (needs the Blaze plan).
// true  = photos, 360 frames and VIDEO FILES are uploaded to Firebase Storage (faster site, video upload works)
// false = photos are kept inside the database (free plan); videos must be a YouTube/.mp4 link
window.SETHI_USE_STORAGE = false;
