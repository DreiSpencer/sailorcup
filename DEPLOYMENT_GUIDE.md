# Firebase Deployment Guide for Sailor App

This guide will help you deploy your Sailor application to Firebase and enable image access for mobile apps.

## Prerequisites

1. **Install Firebase CLI globally:**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase:**
   ```bash
   firebase login
   ```

3. **Verify you're logged in:**
   ```bash
   firebase projects:list
   ```

## Step 1: Initialize Firebase Project

Run Firebase initialization in your project root:

```bash
cd C:\Users\edgar\Downloads\sailor
firebase init
```

**Select the following options:**
- ✅ **Firestore** - Database
- ✅ **Functions** - Backend API (Cloud Functions)
- ✅ **Hosting** - Frontend deployment
- ✅ **Storage** - Image storage

**When prompted:**
- Use existing project: Select your Firebase project (`sailor-cup`)
- Functions: Use TypeScript? **No** (we're using JavaScript)
- ESLint? **Yes** (optional, helps catch errors)
- Install dependencies? **Yes**

## Step 2: Copy Backend Files to Functions Directory

The backend code needs to be in the `functions` directory for Cloud Functions:

1. **Copy backend files to functions directory:**
   ```bash
   # Windows PowerShell
   Copy-Item -Path "backend\*" -Destination "functions\" -Recurse -Exclude "node_modules"
   ```

2. **Make sure the structure looks like:**
   ```
   functions/
     ├── index.js (Cloud Functions entry point)
     ├── package.json
     ├── controllers/
     ├── middleware/
     ├── models/
     ├── routes/
     └── firebase-config/ (copy serviceAccountKey.json here)
   ```

## Step 3: Update Firebase Configuration

1. **Copy your service account key to functions directory:**
   ```bash
   Copy-Item -Path "firebase-config\serviceAccountKey.json" -Destination "functions\firebase-config\serviceAccountKey.json"
   ```

2. **Update `functions/index.js`** - Already created, but verify the path to serviceAccountKey.json is correct.

## Step 4: Install Dependencies

```bash
cd functions
npm install
cd ..
```

## Step 5: Update Frontend API Configuration

Create or update `frontend/src/config/api.js`:

```javascript
const isDevelopment = process.env.NODE_ENV === 'development';

// Firebase Functions URL (replace with your project's actual URL)
const API_URL = isDevelopment 
  ? 'http://localhost:5000' // Local development
  : 'https://us-central1-sailor-cup.cloudfunctions.net/api'; // Production

export default API_URL;
```

Then update `frontend/src/setupProxy.js` or create axios instance:

```javascript
// frontend/src/utils/axios.js
import axios from 'axios';
import apiConfig from '../config/api';

const instance = axios.create({
  baseURL: apiConfig,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default instance;
```

## Step 6: Deploy Storage Rules

Deploy Firebase Storage rules so images are publicly accessible:

```bash
firebase deploy --only storage
```

## Step 7: Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
```

## Step 8: Build Frontend

```bash
cd frontend
npm run build
cd ..
```

## Step 9: Deploy Everything

Deploy all services at once:

```bash
firebase deploy
```

Or deploy individually:

```bash
# Deploy Functions (Backend API)
firebase deploy --only functions

# Deploy Hosting (Frontend)
firebase deploy --only hosting

# Deploy Storage Rules
firebase deploy --only storage

# Deploy Firestore Rules
firebase deploy --only firestore:rules
```

## Step 10: Update Frontend Image URLs

After deployment, images will be stored in Firebase Storage with public URLs like:
```
https://storage.googleapis.com/sailor-cup.appspot.com/products/[filename]
```

The upload endpoint now returns a `url` field with the public URL. Make sure your frontend uses this URL for displaying images.

## Step 11: Get Your API URL

After deploying functions, Firebase will show you the API URL. It will look like:
```
https://us-central1-sailor-cup.cloudfunctions.net/api
```

Use this URL in your mobile app to make API calls.

## Mobile App Image Access

Images are now publicly accessible via Firebase Storage URLs. Your mobile app can fetch images directly from:

```
https://storage.googleapis.com/sailor-cup.appspot.com/products/[filename]
```

The Storage rules allow public read access, so no authentication is needed for mobile apps to fetch images.

## Testing Locally

Before deploying, you can test locally:

```bash
# Start Firebase emulators
firebase emulators:start

# In another terminal, start frontend
cd frontend
npm start
```

The emulators will run on:
- Functions: http://localhost:5001
- Firestore: http://localhost:8080
- Storage: http://localhost:9199

## Troubleshooting

### Issue: Functions deployment fails
- Make sure all dependencies are installed in `functions/` directory
- Check that `serviceAccountKey.json` exists in `functions/firebase-config/`

### Issue: Images not loading
- Verify Storage rules are deployed: `firebase deploy --only storage`
- Check that images are uploaded to Firebase Storage (not local filesystem)
- Verify the image URL format matches Firebase Storage URLs

### Issue: CORS errors
- Cloud Functions automatically handle CORS with `cors({ origin: true })`
- For mobile apps, ensure you're using HTTPS URLs

### Issue: API not accessible
- Check Firebase Functions logs: `firebase functions:log`
- Verify the API URL is correct
- Ensure functions are deployed: `firebase deploy --only functions`

## Environment Variables (Optional)

For sensitive configuration, you can use Firebase Functions environment variables:

```bash
firebase functions:config:set api.key="your-api-key"
```

Then access in code:
```javascript
const apiKey = functions.config().api.key;
```

## Next Steps

1. **Set up continuous deployment** - Connect your GitHub repo to Firebase
2. **Configure custom domain** - Add a custom domain for your hosting
3. **Set up monitoring** - Enable Firebase Performance Monitoring
4. **Configure backups** - Set up Firestore backups

## Important Notes

- **Storage Costs**: Firebase Storage has a free tier (5GB storage, 1GB/day downloads)
- **Functions Costs**: Cloud Functions free tier includes 2 million invocations/month
- **Image URLs**: Always use the public URL returned from the upload endpoint
- **Security**: Storage rules allow public read but authenticated write - adjust as needed

## Support

For issues or questions:
- Firebase Console: https://console.firebase.google.com/
- Firebase Docs: https://firebase.google.com/docs
- Functions Logs: `firebase functions:log`

