export const saveLogToFile = (log) => {
  const blob = new Blob([JSON.stringify(log, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `error-log-${Date.now()}.json`;
  a.click();

  URL.revokeObjectURL(url);
};
