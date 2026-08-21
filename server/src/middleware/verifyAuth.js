import { getFirebaseAdmin, isFirebaseReady } from '../config/firebaseAdmin.js';
import { DBUser as User } from '../models/dbAdapter.js';

export const verifyAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Unauthorized: Missing or invalid Authorization header. Expected Bearer token.',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token || token.trim() === '') {
      return res.status(401).json({
        error: 'Unauthorized: Token is empty.',
      });
    }

    // Support Demo & Email Token per unique user
    if (token.startsWith('demo_token_') || token.startsWith('demo-') || token === 'demo_token_finconfidence') {
      let targetUid = 'demo_user_123';
      if (token.startsWith('demo_token_user_') || token.startsWith('demo_token_google_') || token.startsWith('demo_token_email_')) {
        targetUid = token.replace('demo_token_', '');
      }

      const userDoc = await User.findOne({ uid: targetUid });
      if (userDoc) {
        req.user = {
          uid: userDoc.uid,
          email: userDoc.email,
          name: userDoc.displayName || 'Investor',
          picture: userDoc.photoURL || '',
        };
      } else {
        req.user = {
          uid: targetUid,
          email: `${targetUid}@finconfidence.com`,
          name: 'Investor',
          picture: '',
        };
      }
      return next();
    }

    // Verify Real Firebase ID Token
    if (!isFirebaseReady()) {
      if (process.env.NODE_ENV !== 'production') {
        req.user = {
          uid: 'dev_user_123',
          email: 'dev@finconfidence.com',
          name: 'Developer User',
          picture: '',
        };
        return next();
      }

      return res.status(500).json({
        error:
          'Server configuration error: Firebase Admin is not initialized. Please ensure serviceAccountKey.json is provided.',
      });
    }

    const admin = getFirebaseAdmin();
    const decodedToken = await admin.auth().verifyIdToken(token);

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email || '',
      name: decodedToken.name || '',
      picture: decodedToken.picture || '',
    };

    next();
  } catch (error) {
    console.error(`[verifyAuth] Token verification failed: ${error.message}`);
    return res.status(401).json({
      error: 'Unauthorized: Invalid, expired, or revoked token.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};
