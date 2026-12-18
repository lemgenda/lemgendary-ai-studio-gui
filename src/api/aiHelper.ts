/**
 * Client for the LemGendary AILemGend sidecar service (configured via ecosystem.json).
 */

import { MESH_SERVICES } from "./config";

export interface AiHelperTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AiHelperChatResponse {
  reply: string;
  model: string;
  status: string;
}

const AI_HELPER_BASE = MESH_SERVICES.ailemgend.httpUrl;

export async function checkAiHelperHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${AI_HELPER_BASE}/api/health`, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendAiHelperMessage(
  message: string,
  history: AiHelperTurn[] = [],
): Promise<AiHelperChatResponse> {
  const res = await fetch(`${AI_HELPER_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new Error(`AILemGend API error (${res.status}): ${detail}`);
  }
  return (await res.json()) as AiHelperChatResponse;
}

export interface AiHelperCompareEntry {
  reply: string;
  elapsed_s: number;
}

export interface AiHelperCompareResponse {
  status: string;
  results: Record<string, AiHelperCompareEntry>;
}

export async function sendAiHelperCompare(message: string): Promise<AiHelperCompareResponse> {
  const res = await fetch(`${AI_HELPER_BASE}/api/chat/compare`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history: [] }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new Error(`AILemGend compare error (${res.status}): ${detail}`);
  }
  return (await res.json()) as AiHelperCompareResponse;
}

export async function trackAiHelperEvent(
  eventType: string,
  view: string,
  target = "",
  detail = "",
): Promise<void> {
  try {
    await fetch(`${AI_HELPER_BASE}/api/telemetry/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: eventType, view, target, detail }),
    });
  } catch (err) {
    console.debug("[AILemGend] Telemetry event skipped:", err);
  }
}
