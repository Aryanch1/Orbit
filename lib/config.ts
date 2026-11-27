import Constants from 'expo-constants';

/**
 * Orbit runtime config.
 *
 * Caption suggestions come from the Java serverless backend:
 * POST /api/caption. On native, EXPO_PUBLIC_API_URL is the deployed
 * origin; on web the app calls the same-origin /api path. When no
 * endpoint answers, the app falls back to its on-device demo caption
 * writer (lib/demoai.ts) and labels the suggestions DEMO — captions
 * are always available either way, and nothing is ever presented as
 * live when it is not.
 *
 * No key ever lives in this file or in app code; any key is
 * server-side only in the backend.
 */

/** Deployed backend origin for native, or '' to use same-origin /api on web. */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');

/**
 * Set to true once the Firebase project for Orbit exists and the values
 * in lib/firebase.ts / lib/firebase.native.ts are the real web config.
 * No project exists yet (2026-11-27) — TODO-ORBIT placeholders in both
 * files; wiring is a publish step. The account already has 11 Firebase
 * projects (the limit), so creating one is blocked until an unused
 * project is deleted. Until then the app runs in local/guest mode with
 * the full accounts screens ready in code.
 */
export const firebaseConfigured = false;

/** 'live' when the /api/caption endpoint answers, 'demo' while the on-device writer is used. */
export const geminiMode: 'live' | 'demo' = 'demo';

/** App name and version — read from app.json, the single version source. */
export const appName: string = Constants.expoConfig?.name ?? 'Orbit';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';

/** Figma design file for Orbit. */
export const figmaUrl = 'https://www.figma.com/design/wXk4oIiuwTYzCaMyK8Bcml';
