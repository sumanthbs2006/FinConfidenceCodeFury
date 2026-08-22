/**
 * Direct Google OAuth 2.0 Client using Google Identity Services (GSI) Token Client
 * Eliminates redirect_uri_mismatch by using postMessage token delivery.
 */

const GOOGLE_CLIENT_ID = '482787079807-qbfd9vlu7kkpvpks4dkv8sl3b95usu6e.apps.googleusercontent.com';

export const promptGoogleSignIn = (timeoutMs = 8000) => {
  return new Promise((resolve, reject) => {
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('Google sign-in timed out.'));
      }
    }, timeoutMs);

    const done = (fn) => (arg) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        fn(arg);
      }
    };

    const handleResolve = done(resolve);
    const handleReject = done(reject);

    // 1. Google OAuth2 Token Client via GSI
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      try {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          callback: async (tokenResponse) => {
            if (tokenResponse.error) {
              return handleReject(new Error(tokenResponse.error_description || tokenResponse.error));
            }

            if (tokenResponse.access_token) {
              try {
                // Fetch authenticated Gmail user profile
                const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const profile = await userInfoRes.json();

                if (profile && profile.email) {
                  const googleUser = {
                    uid: `google_${profile.sub}`,
                    email: profile.email,
                    displayName: profile.name || profile.given_name || profile.email.split('@')[0],
                    photoURL: profile.picture || '',
                    googleId: profile.sub,
                    isGoogle: true,
                    getIdToken: async () => tokenResponse.access_token,
                  };
                  return handleResolve(googleUser);
                }
              } catch (err) {
                console.error('Failed to fetch userinfo from Google:', err);
                return handleReject(err);
              }
            }
            handleReject(new Error('Google authorization was cancelled or failed.'));
          },
          error_callback: (err) => {
            handleReject(new Error(err?.message || 'Google Sign-In popup error'));
          },
        });

        // Force Google to show Account Chooser and Consent 'Continue' confirmation dialog
        client.requestAccessToken({ prompt: 'consent select_account' });
        return;
      } catch (err) {
        console.error('initTokenClient error:', err);
        return handleReject(err);
      }
    }

    // 2. If GSI script is still loading, wait 500ms and retry
    setTimeout(() => {
      if (window.google?.accounts?.oauth2) {
        promptGoogleSignIn(timeoutMs - 1000).then(handleResolve).catch(handleReject);
      } else {
        handleReject(
          new Error('Google Identity Service is unavailable on this domain.')
        );
      }
    }, 600);
  });
};
