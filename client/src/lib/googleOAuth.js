/**
 * Direct Google OAuth 2.0 Client
 * Works directly with Google Client ID without requiring Firebase Web Config.
 */

const GOOGLE_CLIENT_ID = '482787079807-qbfd9vlu7kkpvpks4dkv8sl3b95usu6e.apps.googleusercontent.com';

/**
 * Decode JWT from Google Identity Services
 */
const decodeGoogleJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Failed to parse Google JWT payload:', e);
    return null;
  }
};

export const promptGoogleSignIn = () => {
  return new Promise((resolve, reject) => {
    // 1. Try Google Identity Services (GSI)
    if (window.google && window.google.accounts && window.google.accounts.id) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response.credential) {
            const payload = decodeGoogleJwt(response.credential);
            if (payload) {
              const googleUser = {
                uid: `google_${payload.sub}`,
                email: payload.email,
                displayName: payload.name || payload.email.split('@')[0],
                photoURL: payload.picture || '',
                googleId: payload.sub,
                isGoogle: true,
                getIdToken: async () => response.credential || 'demo_token_finconfidence',
              };
              return resolve(googleUser);
            }
          }
          reject(new Error('Google sign-in credential was empty.'));
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      // Prompt One-Tap / Popup
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          // If One-Tap is suppressed by browser, trigger standard Google OAuth flow
          triggerOAuthPopup(resolve, reject);
        }
      });
      return;
    }

    // 2. Fallback to direct OAuth popup
    triggerOAuthPopup(resolve, reject);
  });
};

const triggerOAuthPopup = (resolve, reject) => {
  // Direct Google OAuth 2.0 Web Auth
  const redirectUri = window.location.origin;
  const scope = 'openid email profile';
  const width = 500;
  const height = 600;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
    GOOGLE_CLIENT_ID
  )}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token%20id_token&scope=${encodeURIComponent(
    scope
  )}&nonce=${Date.now()}&prompt=select_account`;

  const popup = window.open(
    authUrl,
    'google_oauth_popup',
    `width=${width},height=${height},left=${left},top=${top},status=no,toolbar=no,menubar=no`
  );

  if (!popup) {
    return reject(new Error('Popup blocked by browser. Please allow popups for localhost.'));
  }

  // Polling for token in popup hash/redirect or timeout
  const interval = setInterval(() => {
    try {
      if (!popup || popup.closed) {
        clearInterval(interval);
        return reject(new Error('Google sign-in popup was closed.'));
      }

      if (popup.location && popup.location.href && popup.location.href.includes(redirectUri)) {
        const hash = popup.location.hash;
        if (hash) {
          const params = new URLSearchParams(hash.substring(1));
          const idToken = params.get('id_token');
          if (idToken) {
            const payload = decodeGoogleJwt(idToken);
            if (payload) {
              clearInterval(interval);
              popup.close();
              const googleUser = {
                uid: `google_${payload.sub}`,
                email: payload.email,
                displayName: payload.name || payload.email.split('@')[0],
                photoURL: payload.picture || '',
                googleId: payload.sub,
                isGoogle: true,
                getIdToken: async () => idToken || 'demo_token_finconfidence',
              };
              return resolve(googleUser);
            }
          }
        }
      }
    } catch (e) {
      // Cross-origin access error while on accounts.google.com - expected until redirect
    }
  }, 400);

  // Safety timeout after 90 seconds
  setTimeout(() => {
    clearInterval(interval);
  }, 90000);
};
