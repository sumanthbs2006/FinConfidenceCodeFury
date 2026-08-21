import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let firebaseAdminApp = null;
let isInitialized = false;

export const initFirebaseAdmin = () => {
  if (isInitialized) {
    return firebaseAdminApp;
  }

  try {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json';
    const resolvedPath = path.isAbsolute(serviceAccountPath)
      ? serviceAccountPath
      : path.resolve(process.cwd(), serviceAccountPath);

    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      firebaseAdminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      isInitialized = true;
      console.log('[FirebaseAdmin] Initialized via FIREBASE_SERVICE_ACCOUNT_JSON');
    } else if (fs.existsSync(resolvedPath)) {
      const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
      firebaseAdminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      isInitialized = true;
      console.log(`[FirebaseAdmin] Initialized successfully with service account from: ${resolvedPath}`);
    } else {
      console.warn(`[FirebaseAdmin] WARNING: Service account file not found at: ${resolvedPath}`);
      console.warn('[FirebaseAdmin] Please download your Firebase service account JSON from Project Settings -> Service Accounts and save it at the configured path.');
    }
  } catch (error) {
    console.error(`[FirebaseAdmin] Initialization failed: ${error.message}`);
  }

  return firebaseAdminApp;
};

export const getFirebaseAdmin = () => {
  if (!isInitialized) {
    initFirebaseAdmin();
  }
  return admin;
};

export const isFirebaseReady = () => isInitialized;
