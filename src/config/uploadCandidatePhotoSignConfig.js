// Single source of truth for which document slots are enabled and required.
// All values are read from Vite environment variables (import.meta.env).

// .env variables (all optional — default shown in comments):
//
//   VITE_UPLOAD_PHOTO_ENABLED=true      # show the Photograph slot
//   VITE_UPLOAD_PHOTO_REQUIRED=true     # make it required on submit
//
//   VITE_UPLOAD_SIGN_ENABLED=true       # show the Signature slot
//   VITE_UPLOAD_SIGN_REQUIRED=true      # make it required on submit
//
//   VITE_UPLOAD_THUMB_ENABLED=true      # show the Thumb Impression slot
//   VITE_UPLOAD_THUMB_REQUIRED=true     # make it required on submit

// Usage:
//   import uploadCandidatePhotoSignConfig from '@/config/uploadCandidatePhotoSignConfig';
//   uploadCandidatePhotoSignConfig.photo.enabled   // true | false
//   uploadCandidatePhotoSignConfig.photo.required  // true | false

const bool = (envVal, defaultValue = true) => {

  if (envVal === undefined || envVal === "") return defaultValue;
  return envVal === "true" || envVal === "1";
};

const uploadCandidatePhotoSignConfig = {
  photo: {
    enabled: bool(import.meta.env.VITE_UPLOAD_PHOTO_ENABLED, true),
    required: bool(import.meta.env.VITE_UPLOAD_PHOTO_REQUIRED, false),
  },
  sign: {
    enabled: bool(import.meta.env.VITE_UPLOAD_SIGN_ENABLED, true),
    required: bool(import.meta.env.VITE_UPLOAD_SIGN_REQUIRED, false),
  },
  thumb: {
    enabled: bool(import.meta.env.VITE_UPLOAD_THUMB_ENABLED, true),
    required: bool(import.meta.env.VITE_UPLOAD_THUMB_REQUIRED, true),
  },
};

export default uploadCandidatePhotoSignConfig;
