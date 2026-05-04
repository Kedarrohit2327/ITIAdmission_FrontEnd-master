const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const SAS_ENDPOINT =
  import.meta.env.VITE_AZURE_SAS_ENDPOINT ||
  `${API_BASE_URL}/api/azurestorage/sas`;
const CONTAINER_URL =
  import.meta.env.VITE_AZURE_CONTAINER_URL ||
  "https://msnsv1storage.blob.core.windows.net/base";

// Runtime guard
if (!SAS_ENDPOINT) {
  console.error(
    "[azureBlobService] VITE_AZURE_SAS_ENDPOINT is not set.\n" +
      "Add it to your .env file:  VITE_AZURE_SAS_ENDPOINT=https://localhost:7001/api/storage/sas",
  );
}

export const ENTITY_CONFIG = {
  candidate: {
    folder: "candidate",
    slots: ["photo", "sign", "thumb", "document"],
  },
};

const getSasUrl = async (blobName) => {
  if (!SAS_ENDPOINT) {
    throw new Error(
      "VITE_AZURE_SAS_ENDPOINT is not configured. Check your .env file.",
    );
  }

  const response = await fetch(SAS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // ✅ FIX: Send current origin so backend/Azure knows the caller
      "X-Requested-Origin": window.location.origin,
    },
    body: JSON.stringify({
      blobName,
      // ✅ FIX: Also send origin in body as fallback
      origin: window.location.origin,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `SAS token request failed (HTTP ${response.status}): ${text}\n` +
        `Endpoint called: ${SAS_ENDPOINT}`,
    );
  }

  const data = await response.json();
  // Accept any common casing from the backend
  const sasUrl = data.sasUrl || data.SasUrl || data.url || data.Url;

  if (!sasUrl) {
    throw new Error(
      "Backend returned no SAS URL.\n" +
        'Expected JSON shape: { "sasUrl": "https://msnsv1storage.blob.core.windows.net/base/...?sv=...&sig=..." }',
    );
  }

  return sasUrl;
};

export const uploadToAzure = ({ file, blobName, onProgress }) =>
  new Promise(async (resolve, reject) => {
    try {
      const sasUrl = await getSasUrl(blobName);

      // ✅ FIX: Validate SAS URL has token
      if (!sasUrl || !sasUrl.includes("?")) {
        reject(new Error("Invalid SAS URL received from server. Token missing."));
        return;
      }

      const xhr = new XMLHttpRequest();

      // Progress
      if (onProgress) {
        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable)
            onProgress(Math.round((e.loaded / e.total) * 100));
        });
      }

      // Completion
      xhr.addEventListener("load", () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          // Strip "?sv=...&sig=..." → permanent public URL
          const blobUrl = sasUrl.split("?")[0];
          resolve({ blobUrl });
        } else {
          // ✅ FIX: Descriptive error per HTTP status
          const statusMessages = {
            403: "Access denied (403). Your SAS token may be expired or the CORS origin is not whitelisted in Azure Portal.",
            404: "Container or blob not found (404). Check your Azure container name.",
            409: "Conflict (409). A blob with this name may already exist.",
            500: "Azure internal server error (500). Try again later.",
          };

          reject(
            new Error(
              statusMessages[xhr.status] ||
                `Azure upload failed: HTTP ${xhr.status}\n` +
                  `Response: ${xhr.responseText}\n` +
                  `Hint: Check CORS settings on msnsv1storage in Azure Portal.\n` +
                  `Your origin: ${window.location.origin}`,
            ),
          );
        }
      });

      xhr.addEventListener("error", () =>
        reject(
          new Error(
            `Network error during Azure upload.\n` +
              `Your origin: ${window.location.origin}\n` +
              `Fix: Add this origin to CORS Allowed Origins in Azure Portal:\n` +
              `  Storage Account → msnsv1storage → Resource Sharing (CORS) → Blob Service\n` +
              `  Allowed Origins: ${window.location.origin}\n` +
              `  Allowed Methods: GET, PUT, DELETE, OPTIONS\n` +
              `  Allowed Headers: x-ms-blob-type, content-type, x-ms-*`,
          ),
        ),
      );

      xhr.addEventListener("abort", () =>
        reject(new Error("Azure upload was aborted.")),
      );

      // PUT directly to Azure
      xhr.open("PUT", sasUrl);
      xhr.setRequestHeader("x-ms-blob-type", "BlockBlob");
      xhr.setRequestHeader(
        "Content-Type",
        file.type || "application/octet-stream",
      );
      xhr.send(file);
    } catch (err) {
      reject(err);
    }
  });

export const buildBlobName = (entityType, entityId, slot, file) => {
  const config = ENTITY_CONFIG[entityType];

  if (!config) {
    throw new Error(
      `Unknown entityType "${entityType}". ` +
        `Valid types: ${Object.keys(ENTITY_CONFIG).join(", ")}`,
    );
  }

  const isValidSlot = (s) =>
    config.slots.includes(s) || config.slots.includes(s.split("_")[0]);

  if (!isValidSlot) {
    throw new Error(
      `Slot "${slot}" is not valid for entity "${entityType}". ` +
        `Valid slots: ${config.slots.join(", ")}`,
    );
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const timestamp = Date.now();

  // e.g. candidates/42/photo_1718001234567.jpg
  return `${config.folder}/${entityId}/${slot}_${timestamp}.${ext}`;
};

export const uploadDocuments = async ({
  entityType,
  entityId,
  files = {},
  onProgress,
}) => {
  const config = ENTITY_CONFIG[entityType];

  if (!config) {
    throw new Error(
      `Unknown entityType "${entityType}". ` +
        `Valid types: ${Object.keys(ENTITY_CONFIG).join(", ")}`,
    );
  }

  // Initialise all slot URLs to null
  const results = Object.fromEntries(
    config.slots.map((slot) => [`${slot}Url`, null]),
  );

  // Upload sequentially — safer on slow connections, easier to debug
  for (const slot of config.slots) {
    const file = files[slot];
    if (!file) continue;

    const blobName = buildBlobName(entityType, entityId, slot, file);

    const { blobUrl } = await uploadToAzure({
      file,
      blobName,
      onProgress: onProgress ? (pct) => onProgress({ slot, pct }) : undefined,
    });

    results[`${slot}Url`] = blobUrl;
  }

  return results;
};