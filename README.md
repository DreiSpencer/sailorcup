# 🥤 Sailor Cup - Milk Tea Management System

Sailor Cup is a comprehensive management system designed for milk tea shops, featuring a robust backend API deployed via Firebase Cloud Functions and a React-based frontend. This system handles user management, product inventory, and secure image storage.

---

## 🚀 Overview

This project is built to streamline operations for "Althea's Aquatic" (Sailor Cup), providing a scalable architecture that supports both web and mobile client applications. It leverages the power of the Firebase ecosystem for authentication, database, storage, and serverless compute.

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js (located in `/frontend`) |
| **Backend** | Node.js, Express.js |
| **Cloud Infrastructure** | Firebase (Functions, Hosting, Firestore, Storage) |
| **Database** | Google Cloud Firestore (NoSQL) |
| **Storage** | Firebase Storage (Public access enabled for mobile) |
| **Authentication** | Firebase Authentication |

---

## 📂 Project Structure

```text
sailorapp/
├── backend/            # Standalone Node.js/Express API
├── frontend/           # React Frontend application
├── functions/          # Firebase Cloud Functions (Backend wrapper)
├── firebase-config/    # Firebase credentials and service accounts
├── tools/              # Utility scripts for maintenance
├── firebase.json       # Firebase deployment configuration
├── firestore.rules     # Security rules for Firestore
├── storage.rules       # Security rules for Firebase Storage
└── DEPLOYMENT_GUIDE.md # Detailed deployment instructions
```

---

## ✨ Key Features

- **Inventory Management**: Full CRUD operations for milk tea products, including price, description, and stock status.
- **Secure Image Uploads**: Integrated image handling using Multer and Firebase Storage, returning public URLs for mobile compatibility.
- **Serverless API**: Backend logic deployed as Firebase Functions, ensuring high availability and zero server maintenance.
- **Role-Based Access**: Secure endpoints protected by Firebase Admin SDK.
- **Mobile Friendly**: API endpoints and image storage optimized for direct consumption by mobile apps.

---

## 🚦 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- Firebase CLI (`npm install -g firebase-tools`)
- A Firebase Project set up in the [Firebase Console](https://console.firebase.google.com/)

### Quick Installation

1. **Install Backend Dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Setup Firebase Config:**
   Place your `serviceAccountKey.json` in the `firebase-config/` directory.

3. **Deploy to Firebase:**
   Follow the [QUICK_START.md](./QUICK_START.md) for step-by-step instructions.

---

## 🚢 Deployment

The project is designed to be deployed entirely on Firebase.

- **Functions**: `firebase deploy --only functions`
- **Hosting**: `firebase deploy --only hosting`
- **Firestore**: `firebase deploy --only firestore:rules`
- **Storage**: `firebase deploy --only storage`

For a full walkthrough, refer to the [Detailed Deployment Guide](./DEPLOYMENT_GUIDE.md).

---

## 🔒 Security Note

**Important:** Never commit sensitive files like `serviceAccountKey.json` to version control. 
- Ensure `firebase-config/serviceAccountKey.json` and `functions/firebase-config/serviceAccountKey.json` are listed in your `.gitignore`.
- If you accidentally pushed a secret, follow [GitHub's secret removal guide](https://docs.github.com/en/code-security/secret-scanning/working-with-secret-scanning-and-push-protection/working-with-push-protection-from-the-command-line#resolving-a-blocked-push).

---

## 🔧 Maintenance Scripts

- **`copy-backend-to-functions.ps1`**: Syncs the `backend/` source code with the `functions/` directory for deployment.
- **`QUICK_START.md`**: Checklist for rapid deployment.
- **`STORAGE_SETUP.md`**: Instructions for configuring public image access.

---

## 📄 Documentation

- [Deployment Guide](./DEPLOYMENT_GUIDE.md)
- [Firebase Auth Fix](./FIREBASE_AUTH_FIX.md)
- [Storage Setup](./STORAGE_SETUP.md)
- [Billing Options](./BILLING_OPTIONS.md)

---
*Created with ❤️ for Althea's Aquatic - Sailor Cup*
