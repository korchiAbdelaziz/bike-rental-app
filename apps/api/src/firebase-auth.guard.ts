import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import * as admin from 'firebase-admin';
// Verifies Firebase ID token sent by mobile as: Authorization: Bearer <idToken>
// Configure FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY (service account).
// Set AUTH_REQUIRED=true in production. In dev without config, requests pass with req.user=null.
let initialized = false;
function ensureAdmin() {
  if (initialized || admin.apps.length) { initialized = true; return true; }
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) return false;
  admin.initializeApp({ credential: admin.credential.cert({ projectId: FIREBASE_PROJECT_ID, clientEmail: FIREBASE_CLIENT_EMAIL, privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') }) });
  initialized = true; return true;
}
@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!ensureAdmin()) {
      if (process.env.AUTH_REQUIRED === 'true') throw new UnauthorizedException('Firebase Admin not configured');
      req.user = null; return true; // dev placeholder
    }
    if (!token) throw new UnauthorizedException('Missing Firebase ID token');
    try { const decoded = await admin.auth().verifyIdToken(token); req.user = { firebaseUid: decoded.uid, email: decoded.email, name: decoded.name }; return true; }
    catch { throw new UnauthorizedException('Invalid Firebase ID token'); }
  }
}
