import * as crypto from 'crypto';
import { getEncryptionSecret } from './security-config';

const ENCRYPTION_KEY = getEncryptionSecret();
const ALGORITHM = 'aes-256-cbc';

/**
 * Encrypt a string using AES-256
 */
export function encrypt(plaintext: string): string {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(16);
  const key = crypto.scryptSync(ENCRYPTION_KEY, salt, 32);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  // Return salt + IV + encrypted data
  return `${salt.toString('hex')}:${iv.toString('hex')}:${encrypted}`;
}

/**
 * Decrypt a string encrypted with encrypt()
 */
export function decrypt(encryptedData: string): string {
  const parts = encryptedData.split(':');

  if (parts.length !== 2 && parts.length !== 3) {
    throw new Error('Invalid encrypted payload format');
  }

  const legacyFormat = parts.length === 2;
  const salt = legacyFormat ? Buffer.from('salt', 'utf8') : Buffer.from(parts[0], 'hex');
  const iv = Buffer.from(legacyFormat ? parts[0] : parts[1], 'hex');
  const encrypted = legacyFormat ? parts[1] : parts[2];

  const key = crypto.scryptSync(ENCRYPTION_KEY, salt, 32);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * Generate a hash for verification (e.g., webhook signatures)
 */
export function generateHash(data: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
}

/**
 * Verify a hash
 */
export function verifyHash(data: string, signature: string, secret: string): boolean {
  const expectedSignature = generateHash(data, secret);
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature),
  );
}