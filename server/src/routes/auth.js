import express from 'express';
import { z } from 'zod';
import { verifyAuth } from '../middleware/verifyAuth.js';
import { DBUser as User } from '../models/dbAdapter.js';

const router = express.Router();


const syncUserSchema = z.object({
  displayName: z.string().optional(),
  photoURL: z.string().url().optional().or(z.literal('')),
});

// POST /api/auth/sync - Idempotent user synchronization on sign-in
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
    const { displayName, photoURL } = parseResult.data;

    const finalDisplayName = displayName || tokenName || email.split('@')[0];
    const finalPhotoURL = photoURL || tokenPicture || '';

    // Upsert user in Mongo
    let user = await User.findOne({ uid });

    if (!user) {
      user = await User.create({
        uid,
        email,
        displayName: finalDisplayName,
        photoURL: finalPhotoURL,
        riskProfile: null,
        createdAt: new Date(),
      });
      console.log(`[Auth] New user created: ${email} (${uid})`);
    } else {
      // Update display name or photo if provided
      let updated = false;
      if (finalDisplayName && user.displayName !== finalDisplayName) {
        user.displayName = finalDisplayName;
        updated = true;
      }
      if (finalPhotoURL && user.photoURL !== finalPhotoURL) {
        user.photoURL = finalPhotoURL;
        updated = true;
      }
      if (updated) {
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
        error: 'User profile not found. Please sync user first.',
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
