# AIDevelo.ai - Implementation & Integration Guide

This document specifies the technical architecture and integration steps required to make the AIDevelo frontend fully functional. It is intended for developers or AI coding assistants (like Cursor).

## 1. Backend Architecture Stack
*   **Runtime:** Node.js (v20+)
*   **Framework:** Express.js (REST API & Webhooks)
*   **Database:** Supabase (PostgreSQL) + RLS enabled
*   **Auth:** Supabase Auth (JWT)
*   **Telephony:** Twilio (Voice Webhooks & Media Streams)
*   **AI/LLM:** Google Gemini (via `@google/genai`) or OpenAI (for Realtime API options)
*   **TTS:** ElevenLabs API (WebSocket or REST)
*   **Vector DB (RAG):** Qdrant (Cloud or Docker)
*   **Calendar:** Google Calendar API (via `googleapis`)

---

## 2. Database Schema (Supabase SQL)

Run this SQL in the Supabase SQL Editor to set up the required tables.

```sql
-- Organizations (Tenants)
CREATE TABLE organizations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users
CREATE TABLE users (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  email TEXT,
  organization_id UUID REFERENCES organizations(id),
  full_name TEXT
);

-- Agents Configuration
CREATE TABLE agents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id),
  name TEXT NOT NULL,
  language TEXT DEFAULT 'Schweizerdeutsch',
  voice_id TEXT, -- ElevenLabs Voice ID
  system_prompt TEXT, -- The "Persona" description
  phone_number TEXT, -- The assigned Twilio number
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Call Logs
CREATE TABLE calls (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  agent_id UUID REFERENCES agents(id),
  twilio_sid TEXT UNIQUE,
  caller_number TEXT,
  duration_seconds INTEGER,
  status TEXT, -- 'completed', 'missed', 'failed'
  recording_url TEXT,
  summary TEXT, -- AI generated summary
  sentiment TEXT, -- 'positive', 'neutral', 'negative'
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Knowledge Base Documents (for RAG)
CREATE TABLE documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  agent_id UUID REFERENCES agents(id),
  filename TEXT,
  content_text TEXT, -- Raw text content
  qdrant_point_id TEXT, -- Reference to vector DB
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 3. Backend API Specification

Create an Express server (`apps/api/server.ts`) with these core routes.

### A. Agent Configuration
*   `GET /api/agent`: Fetch agent config for the logged-in user's organization.
*   `PATCH /api/agent`: Update persona, voice, or name.
    *   *Body:* `{ name, system_prompt, voice_id, language }`
*   `POST /api/agent/generate-persona`: Use Google Gemini to generate a persona based on business inputs (already mocked in frontend).

### B. Twilio Integration (Voice Pipeline)
This is the core of the voice agent.

1.  **Inbound Webhook:** Point Twilio Voice URL to `https://api.aidevelo.ch/twilio/voice`.
    *   *Response (TwiML):*
        ```xml
        <Response>
            <Connect>
                <Stream url="wss://api.aidevelo.ch/connection/twilio" />
            </Connect>
        </Response>
        ```

2.  **WebSocket Handler (`/connection/twilio`):**
    *   **On Connection:** Upgrade request, identify `callSid`.
    *   **On Message (Media):** Receive base64 audio chunks from Twilio.
    *   **Process:**
        1.  Buffer audio.
        2.  Send to STT (Speech-to-Text) service (e.g., Deepgram or OpenAI Whisper).
        3.  Send text to LLM (Gemini `generateContent` with history).
        4.  Receive text response.
        5.  Send text to ElevenLabs WebSocket/Stream API.
        6.  Receive audio chunk from ElevenLabs.
        7.  Send base64 audio back to Twilio WebSocket.

### C. RAG / Knowledge Base
*   `POST /api/documents/upload`: Multer upload handler for PDFs.
    *   *Logic:*
        1.  Extract text from PDF (`pdf-parse`).
        2.  Chunk text (recursive character splitter).
        3.  Generate embeddings using Gemini (`ai.models.embedContent`).
        4.  Upsert vectors to Qdrant.
        5.  Save metadata to Supabase `documents` table.

### D. Google Calendar Integration
*   `GET /api/calendar/auth`: Redirect to Google OAuth2 consent screen.
*   `GET /api/calendar/callback`: Exchange code for tokens. Store `refresh_token` securely in Supabase (encrypted).
*   `GET /api/calendar/slots`: Fetch free/busy slots using the stored token.

---

## 4. Frontend Integration Points

Modify the frontend components to fetch real data instead of mocks.

### 1. `Dashboard.tsx`
*   Replace `useState` for `appointments`, `logs`, and `stats` with **TanStack Query** hooks.
    *   `useQuery({ queryKey: ['dashboard-stats'], queryFn: fetchStats })`
    *   `useQuery({ queryKey: ['agent-config'], queryFn: fetchAgentConfig })`

### 2. `OnboardingWizard.tsx`
*   Step 5 (Finish): Call `POST /api/agent` to save the initial configuration created in the wizard.

### 3. Realtime Test Simulator
*   The "Test Simulator" in `Dashboard.tsx` currently mocks a response.
*   **Integration:** Connect this chat interface to the same logic as the phone agent but via text.
    *   `POST /api/agent/chat`: Send user text, receive AI text response (using the same RAG/System Prompt logic as the voice agent).

---

## 5. Environment Variables (.env)

Ensure these are set in your backend environment (Render/Vercel):

```bash
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=ey...

# Twilio
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+41...

# AI & Voice
GOOGLE_API_KEY=AIza... (Gemini)
ELEVENLABS_API_KEY=xi...
QDRANT_URL=https://...
QDRANT_API_KEY=...

# Google Calendar
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=https://api.aidevelo.ch/calendar/callback
```
