import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'vidya-erp-secret-change-in-production-2025';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '24h';
const REFRESH_EXPIRY = process.env.REFRESH_EXPIRY || '7d';

export interface JwtPayload {
  userId: string;
  role: string;
  email: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // seconds
}

/**
 * Sign a new access token
 */
export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

/**
 * Sign a new refresh token
 */
export function signRefreshToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_EXPIRY });
}

/**
 * Create both access + refresh tokens
 */
export function createTokenPair(payload: JwtPayload): TokenPair {
  const accessToken = signToken(payload);
  const refreshToken = signRefreshToken(payload);
  const expiresIn = parseExpiry(JWT_EXPIRY);
  return { accessToken, refreshToken, expiresIn };
}

/**
 * Verify and decode a token
 */
export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

/**
 * Extract payload from request Authorization header
 */
export function getTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.split(' ')[1];
}

/**
 * Parse expiry string like "24h", "7d" into seconds
 */
function parseExpiry(expiry: string): number {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return 86400; // default 24h
  const num = parseInt(match[1]);
  const unit = match[2];
  switch (unit) {
    case 's': return num;
    case 'm': return num * 60;
    case 'h': return num * 3600;
    case 'd': return num * 86400;
    default: return 86400;
  }
}

/**
 * Helper to get user from request (used in API routes)
 */
export function getUserFromRequest(request: Request): JwtPayload | null {
  const authHeader = request.headers.get('Authorization');
  const token = getTokenFromHeader(authHeader);
  if (!token) return null;
  return verifyToken(token);
}
