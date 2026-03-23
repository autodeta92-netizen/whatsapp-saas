"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllowedOrigins = getAllowedOrigins;
exports.isAllowedOrigin = isAllowedOrigin;
function getAllowedOrigins() {
    const raw = process.env.CORS_ORIGIN || 'http://localhost:3000';
    return raw
        .split(',')
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0);
}
function isAllowedOrigin(origin, allowedOrigins) {
    if (!origin) {
        return true;
    }
    if (allowedOrigins.includes('*')) {
        return true;
    }
    return allowedOrigins.includes(origin);
}
//# sourceMappingURL=cors.js.map