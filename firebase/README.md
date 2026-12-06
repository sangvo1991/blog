# Shared guest reactions with Firebase

Firebase Anonymous Authentication gives each browser a guest ID without a sign-in screen. Firestore stores one document at `posts/{postId}/reactions/{guestId}`, so clicking repeatedly cannot create extra votes for that guest. Selecting another reaction replaces the existing choice. The browser keeps the anonymous ID across visits; clearing site data can create a new ID, which is acceptable for casual duplicate prevention.

## Firebase Console setup

1. Create a project at [Firebase Console](https://console.firebase.google.com/). Google Analytics is optional.
2. Add a **Web app** under **Project settings → Your apps** and copy its public `firebaseConfig` object.
3. Under **Authentication → Sign-in method**, enable **Anonymous**. Under **Authentication → Settings → Authorized domains**, add `sangvo1991.github.io` if needed.
4. Under **Firestore Database**, create a database in **Production mode**. A nearby region such as Singapore is suitable if available. Open its **Rules** tab, replace the rules with [firestore.rules](firestore.rules), and click **Publish**.
5. Add the public Web app config to `src/firebase-config.mjs`. It needs `apiKey`, `authDomain`, `projectId`, and `appId`. The config is public; do not paste a service account key.
6. Deploy the blog. When the config is present, the site shows shared guest reactions and disables Giscus reactions. Giscus comments remain available.

The blog runs three Firestore count queries on each post view, one for each reaction. Counts are shared across readers and refresh after a vote or page reload. The Firestore rules allow public reads and permit each anonymous user to write only their own document with an allowed reaction. Someone determined to manipulate counts can clear browser data to create new guest IDs; preventing that requires stronger abuse controls.
