# Firebase Deployment Guide for Sailor App

This guide will help you deploy your application to Firebase and enable image access for mobile apps.

## Prerequisites

1. Install Firebase CLI globally:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase in your project root:
```bash
firebase init
```

## Step 1: Initialize Firebase Project

Run `firebase init` and select:
- ✅ Firestore (for database)
- ✅ Functions (for backend API)
- ✅ Hosting (for frontend)
- ✅ Storage (for images)

## Step 2: Migrate Images to Firebase Storage

We'll update the upload middleware to use Firebase Storage instead of local filesystem.

## Step 3: Deploy Backend as Cloud Functions

Your Express backend will run as Cloud Functions.

## Step 4: Deploy Frontend to Firebase Hosting

Your React frontend will be served from Firebase Hosting.

## Step 5: Configure Storage Rules for Mobile Access

Set up public read access for images so mobile apps can fetch them.

---

## Detailed Steps

### Step 1: Update Upload Middleware to Use Firebase Storage

The upload middleware (`backend/middleware/upload.js`) needs to be updated to upload to Firebase Storage instead of local filesystem.

### Step 2: Update Backend Index for Cloud Functions

The backend needs to export the Express app as a Cloud Function.

### Step 3: Create Firebase Configuration Files

- `firebase.json` - Firebase project configuration
- `firestore.rules` - Firestore security rules
- `storage.rules` - Storage security rules (for public image access)
- `functions/package.json` - Cloud Functions dependencies

### Step 4: Update Frontend API URLs

Update API calls to use Cloud Functions URLs instead of localhost.

### Step 5: Build and Deploy

Build your frontend and deploy everything to Firebase.

