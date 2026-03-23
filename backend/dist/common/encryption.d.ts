export declare function encrypt(plaintext: string): string;
export declare function decrypt(encryptedData: string): string;
export declare function generateHash(data: string, secret: string): string;
export declare function verifyHash(data: string, signature: string, secret: string): boolean;
