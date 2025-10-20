import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as KakaoStrategy } from "passport-kakao";
import dotenv from "dotenv";

dotenv.config();

const {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL,
  KAKAO_CLIENT_ID,
  KAKAO_CLIENT_SECRET,
  KAKAO_CALLBACK_URL,
} = process.env;

// Google Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: GOOGLE_CLIENT_ID!,
      clientSecret: GOOGLE_CLIENT_SECRET!,
      callbackURL: GOOGLE_CALLBACK_URL || "http://localhost:3009/auth/google/callback",
    },
    (accessToken, _refreshToken, profile, done) => {
      return done(null, profile);
    }
  )
);

// Kakao Strategy
passport.use(
  new KakaoStrategy(
    {
      clientID: KAKAO_CLIENT_ID!,
      clientSecret: KAKAO_CLIENT_SECRET,
      callbackURL: KAKAO_CALLBACK_URL || "http://localhost:3009/auth/kakao/callback",
    },
    (accessToken, _refreshToken, profile, done) => {
      return done(null, profile);
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((obj: any, done) => {
  done(null, obj);
});

export default passport;
