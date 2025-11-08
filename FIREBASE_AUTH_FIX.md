# Firebase Authentication Troubleshooting

## Issue
Firebase CLI authentication tokens have expired or become invalid. You're seeing 401 Unauthenticated errors.

## Solution Steps

### Step 1: Logout and Re-login
```bash
firebase logout
firebase login
```

This will open a browser window for you to authenticate.

### Step 2: If Login Still Fails, Try Login with Different Method
```bash
# Try login with no localhost (if browser doesn't open)
firebase login --no-localhost
```

This will give you a URL and code to manually authenticate.

### Step 3: Verify Authentication
```bash
firebase projects:list
```

If this works, you're authenticated correctly.

### Step 4: Use Existing Project Directly
If you already know your Firebase project ID (`sailor-cup`), you can skip initialization and use the project directly:

```bash
firebase use sailor-cup
```

Or manually set it in `.firebaserc`:
```json
{
  "projects": {
    "default": "sailor-cup"
  }
}
```

## Alternative: Manual Project Setup

If authentication continues to fail, you can manually create the Firebase configuration files:

1. **Create `.firebaserc` file:**
```json
{
  "projects": {
    "default": "sailor-cup"
  }
}
```

2. **The `firebase.json` file is already created** - you can use it as-is.

3. **Skip `firebase init`** and proceed directly to:
   - Copy backend files to functions
   - Install dependencies
   - Deploy

## Quick Fix Commands

```bash
# 1. Clear Firebase cache
firebase logout

# 2. Re-authenticate
firebase login

# 3. Set project directly (if you know the project ID)
firebase use sailor-cup

# 4. Verify
firebase projects:list
```

## If All Else Fails

You can manually configure Firebase without running `firebase init`:

1. Create `.firebaserc` manually (see above)
2. Use the existing `firebase.json` file
3. Copy backend files: `.\copy-backend-to-functions.ps1`
4. Install dependencies: `cd functions && npm install`
5. Deploy: `firebase deploy`

