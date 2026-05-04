export const call = (promise) =>
  promise.then((response) => {
    const data = response?.data ?? response;

    if (data?.Success) return data.Data;
    const err = new Error(data?.Message || "Something went wrong");
    err.serverMessage = data?.Message;
    throw err;
  });
