# Check Firebase Project Access

## Verify Your Account Has Access

Run this command to see if you can access the project:

```bash
firebase projects:list
```

If `sailor-cup` appears in the list, you have access ✅

If you get an error, you need to:
1. Use the account that created the project, OR
2. Have the project owner add your account

## Quick Test

```bash
# Try to use the project
firebase use sailor-cup

# If this works, you're good to go!
# If it fails, you need access
```

## Solution: Add Your Account to the Project

If you're not the project owner, ask the owner to:

1. Go to: https://console.firebase.google.com/project/sailor-cup/settings/iam
2. Click "Add member"
3. Add your email: `your-email@example.com`
4. Select role: **Editor** (minimum for deployment)
5. Click "Add"

Then logout and login again:
```bash
firebase logout
firebase login
firebase use sailor-cup
```

