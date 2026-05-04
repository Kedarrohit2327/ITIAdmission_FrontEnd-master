export const normalizeApiError = (error) => {
  // Axios network error
  if (!error.response) {
    return {
      message: "Network error. Please check internet connection.",
      code: "NETWORK_ERROR",
      status: 0,
    };
  }

  const { status, data } = error.response;

  // If backend returned formatted response
  if (data && typeof data === "object") {
    return {
      message: data.Message || "Something went wrong",
      code: data.ErrorCode || "API_ERROR",
      status: status,
      details: data.Error || null,
      traceId: data.TraceId,
    };
  }

  return {
    message: "Unexpected server error",
    code: "UNKNOWN_ERROR",
    status,
  };
};
