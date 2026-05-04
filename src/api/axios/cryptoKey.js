export const getEncryptionKey = () => {
  const key = import.meta.env.VITE_ENCRYPTION_KEY; // Base64 encoded key
  return key;
};

export const isPayloadEncryptionEnabled = () => {
  const env = import.meta.env.MODE;

  // Explicitly opt-in via env var
  if (import.meta.env.VITE_ENCRYPT_PAYLOAD === "true") return true;
  if (import.meta.env.VITE_ENCRYPT_PAYLOAD === "false") return false;

  // If env var not available, auto-enable in production
  return env === "production";
};
