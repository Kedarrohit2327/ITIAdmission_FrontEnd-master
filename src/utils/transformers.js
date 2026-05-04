export const Transformers = {
  alphabetsOnly: (val) => val.replace(/[^a-zA-Z\s]/g, ""),
  alphabetsAndSpaces: (val) => val.replace(/[^a-zA-Z\s]/g, ""),
  numbersOnly: (val) => val.replace(/[^0-9]/g, ""),
  toPhone: (val) => val.replace(/[^0-9+\-() ]/g, ""),
  alphanumericOnly: (val) => val.replace(/[^a-zA-Z0-9\s]/g, ""),
};
