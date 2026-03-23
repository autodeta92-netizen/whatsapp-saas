"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRequiredEnv = getRequiredEnv;
exports.getJwtSecret = getJwtSecret;
exports.getEncryptionSecret = getEncryptionSecret;
const MIN_SECRET_LENGTH = 32;
function getRequiredEnv(name) {
    const value = process.env[name]?.trim();
    if (!value) {
        throw new Error(`${name} is required`);
    }
    return value;
}
function getJwtSecret() {
    const secret = getRequiredEnv('JWT_SECRET');
    if (secret.length < MIN_SECRET_LENGTH) {
        throw new Error('JWT_SECRET must be at least 32 characters long');
    }
    return secret;
}
function getEncryptionSecret() {
    const key = getRequiredEnv('ENCRYPTION_KEY');
    if (key.length < MIN_SECRET_LENGTH) {
        throw new Error('ENCRYPTION_KEY must be at least 32 characters long');
    }
    return key;
}
//# sourceMappingURL=security-config.js.map