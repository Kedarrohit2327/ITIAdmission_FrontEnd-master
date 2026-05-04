// AES-GCM encryption for outgoing request payloads
// Returns an object with separate encryptedData, iv, and tag (all base64)

import { isPayloadEncryptionEnabled, getEncryptionKey } from "./cryptoKey";

export const encryptPayload = async (data) => {
  if (!isPayloadEncryptionEnabled()) return data;

  try {
    const encoder = new TextEncoder();
    const plainText = encoder.encode(
      typeof data === "string" ? data : JSON.stringify(data),
    );

    // Decode base64 key to raw bytes
    const keyBase64 = getEncryptionKey();
    const keyBinary = atob(keyBase64);
    const keyBytes = new Uint8Array(keyBinary.length);
    for (let i = 0; i < keyBinary.length; i++) {
      keyBytes[i] = keyBinary.charCodeAt(i);
    }

    // Import the key for AES-256-GCM
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyBytes,
      { name: "AES-GCM" },
      false, // non-extractable
      ["encrypt"],
    );

    // Random 12-byte IV (96 bits is optimal for GCM)
    const iv = crypto.getRandomValues(new Uint8Array(12));

    // Encrypt - the result includes the authentication tag at the end
    const cipherBuffer = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, tagLength: 128 },
      cryptoKey,
      plainText,
    );

    // In AES-GCM, the cipherBuffer contains: encrypted_data + tag (last 16 bytes)
    const cipherArray = new Uint8Array(cipherBuffer);
    const tagLength = 16; // 128 bits / 8 = 16 bytes

    // Split ciphertext and tag
    const encryptedData = cipherArray.slice(0, cipherArray.length - tagLength);
    const tag = cipherArray.slice(cipherArray.length - tagLength);

    // Return separate base64-encoded fields
    return {
      encryptedData: btoa(String.fromCharCode(...encryptedData)),
      iv: btoa(String.fromCharCode(...iv)),
      tag: btoa(String.fromCharCode(...tag)),
    };
  } catch (error) {
    throw new Error("Failed to encrypt payload: " + error.message);
  }
};
