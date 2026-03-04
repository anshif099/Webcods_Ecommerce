# Firebase Realtime Database Rules Setup

You are encountering `PERMISSION_DENIED` errors because your Firebase Realtime Database security rules are blocking the requests. You need to update them to allow authenticated users to read and write data.

## Steps to Fix

1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Select your project (**dukaan-be1a4**).
3.  In the left sidebar, click on **Build** > **Realtime Database**.
4.  Click on the **Rules** tab.
5.  Replace the existing rules with the following JSON:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

*This rule allows anyone who is signed in (using the Google Login we implemented) to read and write data. If you want it effectively public (not recommended for production but easiest for testing), you can use `".read": true, ".write": true`.*

6.  Click **Publish**.

## Authenticate in the App

After updating the rules:
1.  Go to your app's Home page.
2.  Click the **Profile Icon** in the header.
3.  Click **Continue with Google** to sign in.
4.  Once signed in, go to `/admin` and try adding a product again.
