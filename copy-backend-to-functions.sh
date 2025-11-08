#!/bin/bash
# Copy Backend Files to Functions Directory
# Run this script before deploying to Firebase

echo "Copying backend files to functions directory..."

# Create functions directory structure if it doesn't exist
mkdir -p functions

# Copy backend files (excluding node_modules)
echo "Copying controllers..."
cp -r backend/controllers functions/ 2>/dev/null || true

echo "Copying middleware..."
cp -r backend/middleware functions/ 2>/dev/null || true

echo "Copying models..."
cp -r backend/models functions/ 2>/dev/null || true

echo "Copying routes..."
cp -r backend/routes functions/ 2>/dev/null || true

# Copy Firebase config
echo "Copying Firebase config..."
mkdir -p functions/firebase-config
cp firebase-config/serviceAccountKey.json functions/firebase-config/serviceAccountKey.json 2>/dev/null || true

echo "Done! Backend files copied to functions directory."
echo "Next steps:"
echo "1. cd functions"
echo "2. npm install"
echo "3. cd .."
echo "4. firebase deploy"

