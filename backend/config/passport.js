import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { env, isGoogleOAuthConfigured } from './env.js';

export function configurePassport() {
  if (!isGoogleOAuthConfigured) {
    console.log(
      '[AUTH] Google OAuth strategy not registered (missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).'
    );
    return false;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: env.googleClientId,
        clientSecret: env.googleClientSecret,
        callbackURL: env.googleCallbackUrl,
        passReqToCallback: true,
      },
      async (req, accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase() || null;
          const googleProfile = {
            googleId: profile.id,
            email,
            firstName: profile.name?.givenName || profile.displayName || 'Guest',
            lastName: profile.name?.familyName || '',
          };
          return done(null, googleProfile);
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  console.log('[AUTH] Passport Google OAuth 2.0 strategy registered.');
  return true;
}

export default passport;
