import { getFirebaseAdmin, isFirebaseReady } from '../config/firebaseAdmin.js';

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

    // Support Demo Token for seamless evaluation / testing
    if (token === 'demo_token_finconfidence' || token.startsWith('demo-')) {
      req.user = {
        uid: 'demo_user_123',
        email: 'demo@finconfidence.com',
        name: 'Chirag (Demo Investor)',
        picture: '',
      };
      return next();
    }

    // Verify Real Firebase ID Token
    if (!isFirebaseReady()) {
      // In development mode if serviceAccount is not yet set, provide a fallback session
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
      error: 'Unauthorized: Invalid, expired, or revoked Firebase token.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};
