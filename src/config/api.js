/**
 * Client-side configuration.
 * All processing and operations execute 100% in-browser with zero backend or external API calls.
 */
export const API_BASE_URL = '';

export function getJsonHeaders() {
  return { 'Content-Type': 'application/json' };
}

export function getAuthHeaders() {
  return {};
}
