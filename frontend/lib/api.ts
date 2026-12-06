
import { getSupabaseClient } from "./supabase";

const API_BASE_URL = "http://127.0.0.1:8000";

// ==========================================
// AUTHENTICATED API FETCH
// ==========================================

export async function apiFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const {
    data: { session },
    error,
  } = await getSupabaseClient().auth.getSession();

  if (error || !session?.access_token) {
    throw new Error("You are not logged in. Please sign in again.");
  }

  const headers = new Headers(options.headers);

  headers.set(
    "Authorization",
    `Bearer ${session.access_token}`
  );

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers,
      cache: options.cache ?? "no-store",
    }
  );

  if (response.status === 401) {
    throw new Error(
      "Your session is invalid or expired. Please log in again."
    );
  }

  return response;
}

// ==========================================
// SECURITY EVENT TYPES
// ==========================================

export interface SecurityEvent {
  id: number;
  event: string;
  severity: string;
  source_ip: string;
}

export interface EventsResponse {
  total_events: number;
  events: SecurityEvent[];
}

// ==========================================
// DETECTION ALERT TYPES
// ==========================================

export interface DetectionAlert {
  id: number;
  rule_name: string;
  title: string;
  description: string;
  severity: string;
  source_ip: string;
  matched_events: number;
  status: string;
  created_at: string;
}

export interface DetectionAlertsResponse {
  total: number;
  alerts: DetectionAlert[];
}

// ==========================================
// INCIDENT TYPES
// ==========================================

export interface SecurityIncident {
  id: number;
  title: string;
  description: string;
  severity: string;
  status: string;
  owner: string;
  created_at: string;
}

export interface IncidentsResponse {
  total_incidents: number;
  incidents: SecurityIncident[];
}

// ==========================================
// GET SECURITY EVENTS
// ==========================================

export async function getSecurityEvents(): Promise<EventsResponse> {
  const response = await apiFetch("/api/events");

  if (!response.ok) {
    throw new Error("Failed to fetch security events");
  }

  return response.json();
}

// ==========================================
// GET DETECTION ALERTS
// ==========================================

export async function getDetectionAlerts(): Promise<DetectionAlertsResponse> {
  const response = await apiFetch("/api/detection/alerts");

  if (!response.ok) {
    throw new Error("Failed to fetch detection alerts");
  }

  return response.json();
}

// ==========================================
// GET SECURITY INCIDENTS
// ==========================================

export async function getSecurityIncidents(): Promise<IncidentsResponse> {
  const response = await apiFetch("/api/incidents");

  if (!response.ok) {
    throw new Error("Failed to fetch security incidents");
  }

  return response.json();
}
