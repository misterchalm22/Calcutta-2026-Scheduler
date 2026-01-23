# Firebase Setup Guide

This guide walks you through setting up a Firebase project for the Calcutta 2026 Scheduler.

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"** (or select an existing one)
3. Enter a project name (e.g., `calcutta-2026-scheduler`)
4. Optionally enable Google Analytics, then click **Continue**
5. Wait for project creation to complete, then click **Continue**

## Step 2: Register a Web App

1. In the left sidebar, click the **Gear icon** (Project settings) next to "Project Overview"
2. Select **Project settings**
3. Scroll down to the **"Your apps"** section at the bottom
4. Click the **Web icon** (`</>`) to add a new web app
   *(If you don't see the icon, look for an **"Add app"** button first, then select Web)*
5. Enter an app nickname (e.g., `Calcutta Scheduler`)
6. **Check** "Also set up Firebase Hosting for this app"
7. Click **Register app**
8. You'll see a configuration object like this:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

1. **Copy these values** — you'll need them for the next step

## Step 3: Configure Environment Variables

1. Copy `.env.example` to `.env` in your project root:

   ```bash
   cp .env.example .env
   ```

2. Open `.env` and fill in the values from Step 2:

   ```
   VITE_FIREBASE_API_KEY=AIza...
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
   VITE_FIREBASE_APP_ID=1:123456789:web:abc123
   ```

## Step 4: Login to Firebase CLI

Run the following command and follow the browser prompts:

```bash
npx firebase login
```

## Step 5: Link Your Project

Link your local project to your Firebase project:

```bash
npx firebase use --add
```

Select your project from the list when prompted.

## Step 6: Deploy

Build and deploy your app:

```bash
npm run deploy
```

This runs `npm run build` and then `firebase deploy --only hosting`.

---

Your app will be available at:

- `https://your-project-id.web.app`
- `https://your-project-id.firebaseapp.com`
