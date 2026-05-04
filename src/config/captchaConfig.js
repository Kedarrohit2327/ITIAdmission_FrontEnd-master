/**
 * Captcha Configuration Utility
 * Reads captcha settings from environment variables
 */

// Helper function to parse boolean from env
const parseBoolean = (value, defaultValue = false) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }
  return value === "true" || value === "1" || value === "yes";
};

// Helper function to parse number from env
const parseNumber = (value, defaultValue = 6) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
};

// Get environment variables
const getEnvVar = (key) => {
  // For Vite (VITE_ prefix)
  if (
    typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env[`VITE_${key}`] !== undefined
  ) {
    return import.meta.env[`VITE_${key}`];
  }

  return undefined;
};

// Captcha Configuration
const captchaConfig = {
  // Whether captcha is enabled or not
  enabled: parseBoolean(getEnvVar("CAPTCHA_ENABLED"), true),

  // Captcha type: 'alphanumeric', 'math', or 'both'
  type: getEnvVar("CAPTCHA_TYPE") || "both",

  // Difficulty for math captcha: 'easy', 'medium', or 'hard'
  difficulty: getEnvVar("CAPTCHA_DIFFICULTY") || "medium",

  // Length for alphanumeric captcha
  length: parseNumber(getEnvVar("CAPTCHA_LENGTH"), 6),

  // Case sensitive
  caseSensitive: parseBoolean(getEnvVar("CAPTCHA_CASE_SENSITIVE"), false),

  // Show clear button
  clearable: parseBoolean(getEnvVar("CAPTCHA_CLEARABLE"), true),

  // Voice/Audio settings
  enableVoice: parseBoolean(getEnvVar("CAPTCHA_ENABLE_VOICE"), true),
  voiceLanguage: getEnvVar("CAPTCHA_VOICE_LANGUAGE") || "en-US",
  voiceRate: parseFloat(getEnvVar("CAPTCHA_VOICE_RATE")) || 0.8,
  voicePitch: parseFloat(getEnvVar("CAPTCHA_VOICE_PITCH")) || 1,
};

// Validate Configuration
const validateCaptchaConfig = () => {
  const validTypes = ["alphanumeric", "math", "both"];
  const validDifficulties = ["easy", "medium", "hard"];

  if (!validTypes.includes(captchaConfig.type)) {
    console.warn(`Invalid CAPTCHA_TYPE: ${captchaConfig.type}. Using 'both'.`);
    captchaConfig.type = "both";
  }

  if (!validDifficulties.includes(captchaConfig.difficulty)) {
    console.warn(
      `Invalid CAPTCHA_DIFFICULTY: ${captchaConfig.difficulty}. Using 'medium'.`,
    );
    captchaConfig.difficulty = "medium";
  }

  if (captchaConfig.length < 4 || captchaConfig.length > 12) {
    console.warn(`Invalid CAPTCHA_LENGTH: ${captchaConfig.length}. Using 6.`);
    captchaConfig.length = 6;
  }

  return captchaConfig;
};

// Export validated configuration
export default validateCaptchaConfig();

// Export individual config getters for convenience
export const isCaptchaEnabled = () => captchaConfig.enabled;
export const getCaptchaType = () => captchaConfig.type;
export const getCaptchaDifficulty = () => captchaConfig.difficulty;
export const getCaptchaLength = () => captchaConfig.length;
export const isCaptchaCaseSensitive = () => captchaConfig.caseSensitive;
export const isCaptchaClearable = () => captchaConfig.clearable;
export const isVoiceEnabled = () => captchaConfig.enableVoice;
export const getVoiceLanguage = () => captchaConfig.voiceLanguage;
export const getVoiceRate = () => captchaConfig.voiceRate;
export const getVoicePitch = () => captchaConfig.voicePitch;
