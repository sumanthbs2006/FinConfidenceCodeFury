import express from 'express';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { verifyAuth } from '../middleware/verifyAuth.js';
import { DBUser as User } from '../models/dbAdapter.js';

const router = express.Router();
const saltRounds = 10;

const registerSchema = z.object({
  email: z.string().email('Please provide a valid email address').trim().toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  displayName: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Please provide a valid email address').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const syncUserSchema = z.object({
  displayName: z.string().optional(),
  photoURL: z.string().url().optional().or(z.literal('')),
  googleId: z.string().optional(),
});

// POST /api/auth/register - Secure, Injection-Proof Email & Password Sign Up
router.post('/register', async (req, res, next) => {
  try {
    const parseResult = registerSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.errors.map((e) => e.message),
      });
    }

    const { email, password, displayName } = parseResult.data;

    // Check if user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please sign in instead.',
      });
    }

    // Securely hash password with bcrypt
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const uid = `user_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
    const finalName = displayName || email.split('@')[0];

    const newUser = await User.create({
      uid,
      email,
      password: hashedPassword,
      displayName: finalName,
      authProvider: 'local',
      createdAt: new Date(),
    });

    console.log(`[Auth] Registered new email user: ${email} (${uid})`);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      user: {
        id: newUser._id,
        uid: newUser.uid,
        email: newUser.email,
        displayName: newUser.displayName,
        authProvider: newUser.authProvider,
        createdAt: newUser.createdAt,
      },
      token: `demo_token_${newUser.uid}`,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login - Secure, Injection-Proof Email & Password Sign In
router.post('/login', async (req, res, next) => {
  try {
    const parseResult = loginSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.errors.map((e) => e.message),
      });
    }

    const { email, password } = parseResult.data;

    // Parameterized lookup
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password. Please check your credentials.',
      });
    }

    if (!user.password) {
      return res.status(400).json({
        error: 'This account was created with Google Sign-In. Please click Continue with Google.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        error: 'Invalid email or password. Please check your credentials.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      user: {
        id: user._id,
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        riskProfile: user.riskProfile,
        riskScore: user.riskScore,
        createdAt: user.createdAt,
      },
      token: `demo_token_${user.uid}`,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/sync - Idempotent Google OAuth user synchronization on sign-in
router.post('/sync', verifyAuth, async (req, res, next) => {
  try {
    const parseResult = syncUserSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid input data',
        details: parseResult.error.errors,
      });
    }

    const { uid, email, name: tokenName, picture: tokenPicture } = req.user;
    const { displayName, photoURL, googleId } = parseResult.data;

    const finalDisplayName = displayName || tokenName || email?.split('@')[0] || 'Investor';
    const finalPhotoURL = photoURL || tokenPicture || '';

    // Upsert user in database
    let user = await User.findOne({ uid });

    if (!user) {
      user = await User.create({
        uid,
        email: email || `${uid}@finconfidence.com`,
        displayName: finalDisplayName,
        photoURL: finalPhotoURL,
        googleId: googleId || null,
        authProvider: googleId || tokenPicture ? 'google' : 'demo',
        riskProfile: null,
        createdAt: new Date(),
      });
      console.log(`[Auth] New OAuth user synchronized: ${user.email} (${uid})`);
    } else {
      let updated = false;
      if (finalDisplayName && user.displayName !== finalDisplayName) {
        user.displayName = finalDisplayName;
        updated = true;
      }
      if (finalPhotoURL && user.photoURL !== finalPhotoURL) {
        user.photoURL = finalPhotoURL;
        updated = true;
      }
      if (googleId && user.googleId !== googleId) {
        user.googleId = googleId;
        updated = true;
      }
      if (updated && user.save) {
        await user.save();
      }
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        riskProfile: user.riskProfile,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me - Retrieve current authenticated user's DB profile
router.get('/me', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const user = await User.findOne({ uid });

    if (!user) {
      return res.status(404).json({
        error: 'User profile not found.',
      });
    }

    return res.status(200).json({
      user: {
        id: user._id,
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        riskProfile: user.riskProfile,
        riskScore: user.riskScore,
        riskProfileUpdatedAt: user.riskProfileUpdatedAt,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
