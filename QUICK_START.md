# Quick Start: Firebase Deployment Checklist

## ✅ Pre-Deployment Checklist

- [ ] Firebase CLI installed: `npm install -g firebase-tools`
- [ ] Logged into Firebase: `firebase login`
- [ ] Firebase project initialized: `firebase init`
- [ ] Backend files copied to `functions/` directory
- [ ] Dependencies installed in `functions/`: `cd functions && npm install`
- [ ] Frontend built: `cd frontend && npm run build`

## 🚀 Deployment Steps

### 1. Copy Backend to Functions (Windows PowerShell)
```powershell
.\copy-backend-to-functions.ps1
```

### 2. Install Functions Dependencies
```bash
cd functions
npm install
cd ..
```

### 3. Deploy Storage Rules (for public image access)
```bash
firebase deploy --only storage
```

### 4. Deploy Firestore Rules
```bash
firebase deploy --only firestore:rules
```

### 5. Deploy Cloud Functions (Backend API)
```bash
firebase deploy --only functions
```

### 6. Deploy Frontend (Hosting)
```bash
firebase deploy --only hosting
```

### 7. Deploy Everything at Once
```bash
firebase deploy
```

## 📱 Mobile App Configuration

After deployment, use these URLs in your mobile app:

### API Endpoint
```
https://us-central1-sailor-cup.cloudfunctions.net/api
```

### Image Storage Base URL
```
https://storage.googleapis.com/sailor-cup.appspot.com/products/
```

### Example Image URL
```
https://storage.googleapis.com/sailor-cup.appspot.com/products/1234567890-filename.jpg
```

## 🔍 Verify Deployment

1. **Check Functions URL:**
   - Go to Firebase Console > Functions
   - Copy the API URL (format: `https://us-central1-[PROJECT-ID].cloudfunctions.net/api`)

2. **Test API:**
   ```bash
   curl https://us-central1-sailor-cup.cloudfunctions.net/api/health
   ```

3. **Check Storage:**
   - Go to Firebase Console > Storage
   - Verify images are being uploaded to `products/` folder

4. **Check Hosting:**
   - Your frontend will be available at: `https://sailor-cup.web.app` or `https://sailor-cup.firebaseapp.com`

## 🔧 Important Notes

1. **Update API URL:** After deployment, update `frontend/src/config/api.js` with your actual Functions URL

2. **Image URLs:** The upload endpoint now returns a `url` field with the public Firebase Storage URL. Use this URL in your mobile app.

3. **CORS:** Cloud Functions automatically handle CORS, so mobile apps can make requests directly.

4. **Storage Rules:** Images are publicly readable (no auth required for mobile apps to fetch images).

## 📚 Full Documentation

See `DEPLOYMENT_GUIDE.md` for detailed instructions and troubleshooting.

