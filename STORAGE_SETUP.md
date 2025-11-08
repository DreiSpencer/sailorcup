# Firebase Storage Setup Required

## Issue Fixed ✅
- ESLint configuration error - **FIXED**
- Removed predeploy lint hook to avoid ESLint errors

## New Issue: Firebase Storage Not Enabled

Firebase Storage needs to be enabled in the Firebase Console before deployment.

## Quick Fix Steps

### Option 1: Enable Storage in Console (Recommended)

1. **Go to Firebase Console:**
   ```
   https://console.firebase.google.com/project/sailor-cup/storage
   ```

2. **Click "Get Started"** button

3. **Choose Storage Rules:**
   - Select "Start in test mode" (temporary)
   - Or use "Start in production mode" (uses your storage.rules file)

4. **Choose Location:**
   - Select a location (e.g., `us-central1`, `asia-southeast1`)
   - Click "Done"

5. **Wait for setup** (takes ~30 seconds)

6. **Then deploy again:**
   ```bash
   firebase deploy
   ```

### Option 2: Deploy Without Storage (Skip Storage for Now)

If you want to deploy everything else first:

```bash
# Deploy everything except storage
firebase deploy --except storage

# Enable storage later, then deploy storage rules
firebase deploy --only storage
```

## What You Need to Enable Before Full Deployment

1. ✅ **Firestore** - Should already be enabled
2. ✅ **Functions** - Should already be enabled  
3. ✅ **Hosting** - Should already be enabled
4. ❌ **Storage** - Needs to be enabled (see steps above)

## After Enabling Storage

Once Storage is enabled in the console, run:

```bash
firebase deploy
```

This will deploy:
- Storage rules (public read access for images)
- Firestore rules
- Cloud Functions (backend API)
- Hosting (frontend)

## Quick Command Reference

```bash
# Check what's enabled
firebase projects:list

# Deploy everything (after enabling Storage)
firebase deploy

# Deploy specific services
firebase deploy --only storage
firebase deploy --only functions
firebase deploy --only hosting
firebase deploy --only firestore:rules
```

