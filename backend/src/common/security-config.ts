const MIN_SECRET_LENGTH = 32;

export function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return value;
}

export function getJwtSecret(): string {
  const secret = getRequiredEnv('JWT_SECRET');
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }
  return secret;
}

export function getEncryptionSecret(): string {
  const key = getRequiredEnv('ENCRYPTION_KEY');
  if (key.length < MIN_SECRET_LENGTH) {
    throw new Error('ENCRYPTION_KEY must be at least 32 characters long');
  }
  return key;
}
