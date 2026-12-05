# Taap setup

## 1. Run it on your computer

Install Node.js 22 LTS or newer (https://nodejs.org). Check with `node -v` (needs 20.19+ or 22.12+).

Open this folder in your IDE, then in its terminal:

    npm install
    npm run dev

Open http://localhost:5173. With no Firebase keys it runs in **demo mode** (sample data, saved in this browser).

If PowerShell says scripts are disabled, use `npm.cmd` instead of `npm`.

## 2. Create the Firebase project

Use your **personal** Google account. The free Spark plan is enough; no card needed.

1. Go to https://console.firebase.google.com and create a project (Google Analytics is not needed).
2. **Register a web app:** on the project overview, click the web icon `</>`, give it a nickname, register.
   Leave "Firebase Hosting" unticked. Firebase shows a `firebaseConfig = { ... }` block.
3. **Authentication:** Security > Authentication > Get started > Sign-in method.
   Enable **Email/Password** and **Google**.
4. **Allow localhost:** Authentication > Settings > Authorized domains. If `localhost` is not listed, add it.
5. **Database:** Databases & Storage > Firestore > Create database.
   Choose Standard edition if asked, a location near you (for India: `asia-south1`, Mumbai; it cannot be
   changed later), and **Production mode**.
6. **Security rules:** Firestore > Rules tab. Replace everything with the contents of `firestore.rules`
   from this folder, then **Publish**. Without this step the app gets "permission denied".

## 3. Add your configuration

In your IDE, copy `.env.example` and name the copy `.env.local` (same folder as `package.json`).
Fill it from the `firebaseConfig` block
(also found later under Project settings > Your apps):

| firebaseConfig key  | Line in .env.local                  |
|---------------------|-------------------------------------|
| apiKey              | VITE_FIREBASE_API_KEY               |
| authDomain          | VITE_FIREBASE_AUTH_DOMAIN           |
| projectId           | VITE_FIREBASE_PROJECT_ID            |
| storageBucket       | VITE_FIREBASE_STORAGE_BUCKET        |
| messagingSenderId   | VITE_FIREBASE_MESSAGING_SENDER_ID   |
| appId               | VITE_FIREBASE_APP_ID                |

No quotes, no commas, no spaces around `=`. Example: `VITE_FIREBASE_PROJECT_ID=my-tasks-1a2b3`

Stop the dev server (Ctrl+C) and run `npm run dev` again. You should now see the sign-in screen.

These web keys are visible to anyone using the site; that is normal for Firebase. Your data is protected
by sign-in plus the security rules. Never put a *service account* JSON file in this project.

## 4. Test the connection

- [ ] Create an account with email and password.
- [ ] Add a project and a task. They appear in Firestore > Data under `users/<your id>/`.
- [ ] Sign out, sign in with Google.
- [ ] Open the app in a second browser with the same account; changes appear live.
- [ ] Turn off the network, edit a task, turn it on again; the edit reaches Firestore.

To test the production build with the service worker: `npm run build` then `npm run preview`.

## 5. Push to GitHub with your personal account (later)

Your computer has organisation credentials saved. To keep them out of this repository, name your
personal account explicitly. Create an empty repository on your personal GitHub, then in this folder:

    git init -b main
    git config user.name "Your Name"
    git config user.email "your-personal@email.com"
    git config credential.useHttpPath true
    git remote add origin https://YOUR_USERNAME@github.com/YOUR_USERNAME/REPO.git
    git remote -v                      # check it shows YOUR_USERNAME
    git add .
    git status                         # .env.local must NOT be listed
    git commit -m "Initial commit"
    git push -u origin main

When the sign-in window appears, make sure the browser is signed in to your **personal** GitHub
(a private window helps). If it pushes or fails as the organisation account, stop and check the remote URL.
You do not need to delete anything from Windows Credential Manager.

## 6. Deploy (choose one)

### Option A: Vercel
1. https://vercel.com > Add New > Project > import the repository. Framework: Vite (auto-detected).
2. Add the six `VITE_FIREBASE_*` values under Environment Variables, then Deploy.
3. Do not set `VITE_BASE`.

### Option B: GitHub Pages
(Free for public repositories; private ones need a paid GitHub plan.)
0. In your IDE, create the folders `.github/workflows` and copy `docs/github-pages-workflow.yml.txt`
   into them as `deploy.yml`. Commit and push it.
1. Repository > Settings > Pages > Source: **GitHub Actions**.
2. Settings > Secrets and variables > Actions > **Variables** tab: add the six `VITE_FIREBASE_*` values.
3. Actions tab > "Deploy to GitHub Pages" > Run workflow. Later pushes to `main` deploy automatically.

### Then, for either option
In Firebase: Authentication > Settings > Authorized domains > add your live domain
(`your-app.vercel.app` or `YOUR_USERNAME.github.io`, without `https://` or a path).

## 7. Install on your phone

Installing needs the deployed HTTPS address (a `http://192.168...` address from your computer will not work).

- **Android (Chrome):** open the site > Profile > Install on this device, or menu > Add to Home screen.
- **iPhone (Safari):** open the site > Share > Add to Home Screen.

If Google sign-in does not complete inside the installed iPhone app, use email and password.

## Changing the Firestore data shape
If you add a field to tasks or projects, add it to `firestore.rules` too and publish again,
otherwise writes are rejected.
