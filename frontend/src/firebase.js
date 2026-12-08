import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getPublicConfig } from './utils/publicConfig';

let clientPromise = null;

export function getFirebaseClient() {
  if (!clientPromise) {
    clientPromise = getPublicConfig().then(({ firebaseConfig }) => {
      if (!firebaseConfig?.apiKey) {
        throw new Error('Firebase configuration missing on server');
      }
      const app = initializeApp(firebaseConfig);
      const auth = getAuth(app);
      const googleProvider = new GoogleAuthProvider();
      return { app, auth, googleProvider };
    });
  }
  return clientPromise;
}
