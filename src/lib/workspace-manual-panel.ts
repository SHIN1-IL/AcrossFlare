const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

/** Existing 3x-ui panel URL for Workspace manual exceptions. Empty when unset or invalid. */
export function workspaceManualPanelUrl(
  raw: string | undefined = process.env.WORKSPACE_MANUAL_PANEL_URL
) {
  const value = (raw ?? "").trim();
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
      return null;
    }
    if (url.username || url.password) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}
