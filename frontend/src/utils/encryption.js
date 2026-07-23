const ENCRYPTION_KEY_STRING = 'ksp_intelligence_portal_local_key_encryption_secret';

// Helper to convert string to ArrayBuffer
const strToBuf = (str) => new TextEncoder().encode(str);

// Helper to convert ArrayBuffer to base64
const bufToBase64 = (buf) => {
  const binary = String.fromCharCode(...new Uint8Array(buf));
  return window.btoa(binary);
};

// Helper to convert base64 to ArrayBuffer
const base64ToBuf = (b64) => {
  const binary = window.atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

// Import or derive key from static string using SHA-256
async function getCryptoKey() {
  const hash = await window.crypto.subtle.digest('SHA-256', strToBuf(ENCRYPTION_KEY_STRING));
  return await window.crypto.subtle.importKey(
    'raw',
    hash,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts plain text using AES-256-GCM
 * Returns base64 encoded string containing [IV (12 bytes) + CipherText]
 */
export async function encryptData(plainText) {
  try {
    const key = await getCryptoKey();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encodedData = strToBuf(plainText);
    
    const cipherBuffer = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      encodedData
    );
    
    // Concatenate IV and CipherText
    const combined = new Uint8Array(iv.length + cipherBuffer.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(cipherBuffer), iv.length);
    
    return bufToBase64(combined.buffer);
  } catch (err) {
    console.error('Encryption failed:', err);
    return null;
  }
}

/**
 * Decrypts a base64 encoded cipher text containing [IV (12 bytes) + CipherText]
 * Returns original plain text
 */
export async function decryptData(cipherBase64) {
  try {
    if (!cipherBase64) return null;
    const key = await getCryptoKey();
    const combinedBuffer = base64ToBuf(cipherBase64);
    const combinedBytes = new Uint8Array(combinedBuffer);
    
    // Extract IV (first 12 bytes)
    const iv = combinedBytes.slice(0, 12);
    // Extract CipherText
    const cipherText = combinedBytes.slice(12);
    
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      cipherText.buffer
    );
    
    return new TextDecoder().decode(decryptedBuffer);
  } catch (err) {
    console.error('Decryption failed:', err);
    return null;
  }
}
