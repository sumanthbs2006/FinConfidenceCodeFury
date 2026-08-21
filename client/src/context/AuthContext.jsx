import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseClientConfigured } from '../lib/firebase';
import { apiClient } from '../lib/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [mongoUser, setMongoUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Sync current user with backend database
  const syncWithBackend = async (targetUser) => {
    try {
      const response = await apiClient.post('/auth/sync', {
        displayName: targetUser.displayName || 'Investor',
        photoURL: targetUser.photoURL || '',
      });

      if (response && response.user) {
        setMongoUser(response.user);
        return response.user;
      }
    } catch (err) {
      console.warn('[AuthContext] Backend sync notice:', err.message);
      setMongoUser({
        uid: targetUser.uid,
        email: targetUser.email,
        displayName: targetUser.displayName,
        photoURL: targetUser.photoURL,
        riskProfile: null,
      });
    }
    return null;
  };

  // Refreshes the mongoUser from backend
  const refreshMongoUser = async () => {
    try {
      const response = await apiClient.get('/auth/me');
      if (response && response.user) {
        setMongoUser(response.user);
      }
    } catch (err) {
      console.error('[AuthContext] Failed to refresh user profile:', err);
    }
  };

  // Email & Password Sign In
  const signInWithEmail = async (email, password) => {
    setAuthError(null);

    // 1. Try Firebase Auth if configured
    if (isFirebaseClientConfigured() && auth) {
      try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const loggedUser = result.user;
        localStorage.removeItem('finconfidence_demo_user');
        setUser(loggedUser);
        await syncWithBackend(loggedUser);
        return loggedUser;
      } catch (error) {
        console.error('[AuthContext] Firebase email sign in error:', error);
      }
    }

    // 2. Direct backend bcrypt login
    try {
      const res = await apiClient.post('/auth/login', { email, password });
      if (res?.user) {
        const emailUser = {
          uid: res.user.uid,
          email: res.user.email,
          displayName: res.user.displayName,
          photoURL: res.user.photoURL || '',
          getIdToken: async () => res.token || 'demo_token_finconfidence',
        };
        localStorage.setItem('finconfidence_demo_user', JSON.stringify(emailUser));
        setUser(emailUser);
        setMongoUser(res.user);
        return emailUser;
      }
    } catch (err) {
      setAuthError(err.message || 'Login failed.');
      throw err;
    }
  };

  // Email & Password Sign Up
  const signUpWithEmail = async (email, password, displayName) => {
    setAuthError(null);

    // 1. Try Firebase Auth if configured
    if (isFirebaseClientConfigured() && auth) {
      try {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = result.user;
        if (displayName) {
          await updateProfile(newUser, { displayName });
        }
        localStorage.removeItem('finconfidence_demo_user');
        setUser(newUser);
        await syncWithBackend(newUser);
        return newUser;
      } catch (error) {
        console.error('[AuthContext] Firebase email sign up error:', error);
      }
    }

    // 2. Direct backend bcrypt registration
    try {
      const res = await apiClient.post('/auth/register', {
        email,
        password,
        displayName,
      });

      if (res?.user) {
        const emailUser = {
          uid: res.user.uid,
          email: res.user.email,
          displayName: res.user.displayName,
          photoURL: '',
          getIdToken: async () => res.token || 'demo_token_finconfidence',
        };
        localStorage.setItem('finconfidence_demo_user', JSON.stringify(emailUser));
        setUser(emailUser);
        setMongoUser(res.user);
        return emailUser;
      }
    } catch (err) {
      setAuthError(err.message || 'Registration failed.');
      throw err;
    }
  };

  // Instant 1-Click Demo Login
  const signInAsDemoUser = async () => {
    setAuthError(null);
    const demoUser = {
      uid: 'demo_user_123',
      email: 'demo@finconfidence.com',
      displayName: 'Chirag (Demo Investor)',
      photoURL: '',
      isDemo: true,
      getIdToken: async () => 'demo_token_finconfidence',
    };

    localStorage.setItem('finconfidence_demo_user', JSON.stringify(demoUser));
    setUser(demoUser);
    await syncWithBackend(demoUser);
    return demoUser;
  };

  // Google Sign-In with Popup
  const signInWithGoogle = async () => {
    setAuthError(null);

    if (!isFirebaseClientConfigured() || !auth) {
      const msg =
        'Google Sign-In requires Firebase API keys in client/.env. You can use Email Sign-In or 1-Click Demo Mode below!';
      setAuthError(msg);
      throw new Error(msg);
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const loggedUser = result.user;
      localStorage.removeItem('finconfidence_demo_user');
      setUser(loggedUser);
      await syncWithBackend(loggedUser);
      return loggedUser;
    } catch (error) {
      console.error('[AuthContext] Sign in error:', error);
      let friendlyMessage = 'Sign-in failed. Please try again.';

      if (error.code === 'auth/popup-closed-by-user') {
        friendlyMessage = 'Sign-in popup was closed before completing authentication.';
      } else if (error.code === 'auth/cancelled-popup-request') {
        friendlyMessage = 'Previous sign-in popup was cancelled.';
      } else if (error.code === 'auth/unauthorized-domain') {
        friendlyMessage =
          'This domain is not authorized in Firebase Console (Auth -> Settings -> Authorized domains).';
      } else if (error.code === 'auth/network-request-failed') {
        friendlyMessage = 'Network error during sign-in. Please check your internet connection.';
      } else if (
        error.code === 'auth/configuration-not-found' ||
        error.code === 'auth/invalid-api-key'
      ) {
        friendlyMessage =
          'Invalid Firebase configuration. You can use Email login or 1-Click Demo Mode below!';
      } else if (error.message) {
        friendlyMessage = error.message;
      }

      setAuthError(friendlyMessage);
      throw new Error(friendlyMessage);
    }
  };

  // Sign out
  const signOutUser = async () => {
    setAuthError(null);
    try {
      localStorage.removeItem('finconfidence_demo_user');
      if (auth) {
        await firebaseSignOut(auth).catch(() => {});
      }
      setUser(null);
      setMongoUser(null);
    } catch (error) {
      console.error('[AuthContext] Sign out error:', error);
      setAuthError('Failed to sign out. Please try again.');
    }
  };

  const clearError = () => setAuthError(null);

  useEffect(() => {
    // 1. Check for stored demo/email user session
    const storedDemo = localStorage.getItem('finconfidence_demo_user');
    if (storedDemo) {
      try {
        const parsed = JSON.parse(storedDemo);
        parsed.getIdToken = async () => 'demo_token_finconfidence';
        setUser(parsed);
        syncWithBackend(parsed).finally(() => setLoading(false));
        return;
      } catch (e) {
        localStorage.removeItem('finconfidence_demo_user');
      }
    }

    // 2. If real Firebase auth is available, subscribe
    if (auth) {
      const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        setUser(currentUser);
        if (currentUser) {
          await syncWithBackend(currentUser);
        } else {
          setMongoUser(null);
        }
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, []);

  const value = {
    user,
    mongoUser,
    loading,
    authError,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signInAsDemoUser,
    signOutUser,
    refreshMongoUser,
    clearError,
    isAuthenticated: Boolean(user),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
