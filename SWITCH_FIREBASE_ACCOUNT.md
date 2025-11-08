# How to Switch Firebase Login Accounts

## Problem
Firebase CLI automatically logs you in with cached credentials, so you can't choose which account to use.

## Solution: Force Logout and Re-login

### Step 1: Check Which Account is Currently Logged In
```bash
firebase login:list
```

This shows all accounts that are logged in.

### Step 2: Logout from All Accounts
```bash
firebase logout
```

This clears all cached credentials.

### Step 3: Login with Your Desired Account
```bash
firebase login
```

This will:
- Open a browser window
- Ask you to sign in with Google
- Choose the account you want to use

### Step 4: Verify Your Account
```bash
firebase projects:list
```

Check if your project (`sailor-cup`) appears in the list. If it does, you have access with that account.

## Alternative: Login Without Browser (Manual)

If the browser doesn't open or you want to use a specific account:

```bash
firebase login --no-localhost
```

This will:
1. Give you a URL to visit
2. Provide a code to enter
3. Let you manually choose which Google account to use

## Verify Current Account

After logging in, check which account you're using:

```bash
# Option 1: Check active account
firebase login:list

# Option 2: Check project access
firebase projects:list

# Option 3: Try to use the project
firebase use sailor-cup
```

## If You Have Multiple Google Accounts

If you have multiple Google accounts and want to use a specific one:

1. **Logout completely:**
   ```bash
   firebase logout
   ```

2. **Open browser in incognito/private mode** (to avoid auto-login)

3. **Run login:**
   ```bash
   firebase login
   ```

4. **In the browser, manually choose the account** you want to use

5. **Or use the manual method:**
   ```bash
   firebase login --no-localhost
   ```
   Then paste the URL in incognito mode and choose your account

## Quick Command Sequence

```bash
# 1. Check current accounts
firebase login:list

# 2. Logout from all
firebase logout

# 3. Login (will prompt for account selection)
firebase login

# 4. Verify access
firebase use sailor-cup

# 5. If successful, you're ready to deploy!
```

## Troubleshooting

### If `firebase login` still auto-logs in:
1. Clear browser cookies for `accounts.google.com`
2. Use incognito/private mode
3. Use `firebase login --no-localhost` method

### If you can't access the project:
- Make sure the account you're using has access to `sailor-cup` project
- The project owner needs to add your account as a collaborator
- Check Firebase Console: https://console.firebase.google.com/project/sailor-cup/settings/iam

