// Decrypt payloads from server
// Expects: { encryptedData, iv, tag } where all are base64 strings
// Returns the parsed JSON object, or null if decryption fails.

import { isPayloadEncryptionEnabled, getEncryptionKey } from "./cryptoKey";

export const decryptPayload = async (encryptedResponse) => {
  if (!isPayloadEncryptionEnabled()) {
    // If encryption is disabled, return as-is
    if (typeof encryptedResponse === "object") return encryptedResponse;

    try {
      return JSON.parse(encryptedResponse);
    } catch {
      return encryptedResponse;
    }
  }

  try {
    // Check if response has the expected structure
    if (
      !encryptedResponse ||
      !encryptedResponse.encryptedData ||
      !encryptedResponse.iv ||
      !encryptedResponse.tag
    ) {
      console.warn("Response does not have encrypted format, returning as-is");
      return encryptedResponse;
    }

    // Decode base64 key
    const keyBase64 = getEncryptionKey();
    const keyBinary = atob(keyBase64);
    const keyBytes = new Uint8Array(keyBinary.length);
    for (let i = 0; i < keyBinary.length; i++) {
      keyBytes[i] = keyBinary.charCodeAt(i);
    }

    // Decode base64 IV
    const ivBinary = atob(encryptedResponse.iv);
    const iv = new Uint8Array(ivBinary.length);
    for (let i = 0; i < ivBinary.length; i++) {
      iv[i] = ivBinary.charCodeAt(i);
    }

    // Decode base64 encrypted data
    const encDataBinary = atob(encryptedResponse.encryptedData);
    const encryptedData = new Uint8Array(encDataBinary.length);
    for (let i = 0; i < encDataBinary.length; i++) {
      encryptedData[i] = encDataBinary.charCodeAt(i);
    }

    // Decode base64 tag
    const tagBinary = atob(encryptedResponse.tag);
    const tag = new Uint8Array(tagBinary.length);
    for (let i = 0; i < tagBinary.length; i++) {
      tag[i] = tagBinary.charCodeAt(i);
    }

    // Combine encrypted data and tag for Web Crypto API
    // Web Crypto expects: ciphertext + tag concatenated
    const cipherWithTag = new Uint8Array(encryptedData.length + tag.length);
    cipherWithTag.set(encryptedData, 0);
    cipherWithTag.set(tag, encryptedData.length);

    // Import the key for decryption
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyBytes,
      { name: "AES-GCM" },
      false,
      ["decrypt"],
    );

    // Decrypt
    const plainBuffer = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv, tagLength: 128 },
      cryptoKey,
      cipherWithTag,
    );

    // Decode and parse
    const decoder = new TextDecoder();
    const plainText = decoder.decode(plainBuffer);
    return JSON.parse(plainText);
  } catch (e) {
    console.error("Decryption failed:", e);
    return null; // Signal to interceptor that decryption failed
  }
};
