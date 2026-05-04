export const allParamsDefined = (...params) =>
  params.every((p) => p !== null && p !== undefined && p !== "");
