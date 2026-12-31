# Nirnaya API Documentation

## Base URL
```
Production: https://vidhiai-in--nirnayo-api.modal.run/api/v1
Development: http://localhost:8000/api/v1
```

## Authentication

All API requests require JWT authentication via Clerk.

### Header Format
```
Authorization: Bearer <clerk_jwt_token>
```

### Token Acquisition (Frontend)
```typescript
import { useAuth } from "@clerk/react";

const { getToken } = useAuth();
const token = await getToken();
```

---

## API Endpoints

### Table of Contents
1. [Authentication & System](#1-authentication--system)
2. [Policy chat](#2-policy-chat)
3. [HS Code Explorer](#3-hs-code-explorer)
4. [Compliance Report](#4-compliance-report)
5. [Private Documents](#5-private-documents)
6. [History](#6-history)

---

## 1. Authentication & System

### GET `/system/status`
**Description**: How much data is loaded and how new it is. The counts are kept for five minutes.

**Authentication**: None

**Response**:
```json
{
  "status": "ok", // "degraded" when the database does not answer. Then the counts are missing
  "database": "ok", // or "unavailable"
  "documents": 269,
  "passages": 4345,
  "latest_document_date": "2026-12-21",
  "hs_codes": 12571,
  "hs_data_last_updated": "2026-12-29"
}
```

It answers `200` in both cases. It does not check the AI service.

### GET `/system/health-check`
**Authentication**: None. Answers `{"status": "ok", "message": "Nirnayo backend running"}` without using the database.

---

## 2. Policy chat

### POST `/ask`
**Description**: Ask a question using RAG (Retrieval-Augmented Generation)

**Authentication**: Required

**Request Body**:
```json
{
  "query": "What are the BIS standards for importing solar panels?",
  "top_k": 8, // Number of public passages to use
  "use_my_documents": false // Also search the user's own PDFs
}
```

**Response**:
```json
{
  "answer": "BIS standards for solar panels (HS Code 8541)...",
  "sources": [
    {
      "id": "…",
      "content": "Solar panels under HS Code 8541...",
      "doc_level": "p2", // p0 law, p1 notification, p2 circular, p2_pn public notice, "private" for the user's own PDFs
      "metadata": {"title": "…"},
      "distance": 0.31
    }
  ]
}
```

**Status Codes**:
- `200`: Success
- `400`: Invalid query (too short, empty)
- `401`: Authentication required
- `429`: Rate limit exceeded

---

## 3. HS Code Explorer

### POST `/hs/predict/`
**Description**: Find the HS codes that fit a product description

**Authentication**: Required

**Request Body**:
```json
{ "description": "Phone charger with a USB-C cable", "schedule_type": "import" } // "import" | "export"
```

**Response**:
```json
{
  "predictions": [ // at most 5. Empty when nothing is similar enough
    {
      "hs_code": "85044030",
      "description": "…",
      "path": "…", // wording of the headings above the code, then its description
      "chapter": 85,
      "policy": "Free",
      "policy_conditions": null,
      "score": 0.71 // similarity, not a probability
    }
  ],
  "explanation": "…" // why the AI chose the first code
}
```

`explanation` is null when the AI is not available, or when it named a code that is not in the list. The codes are then in
order of similarity.

---

### POST `/hs/search/`
**Description**: Search HS codes by word and by meaning

**Authentication**: Required

**Request Body**:
```json
{ "query": "smartphone accessories", "schedule_type": "import" }
```

**Response**:
```json
{
  "results": [
    { "hs_code": "85177990", "description": "…", "policy": "Free", "policy_conditions": null }
  ],
  "ai_summary": "…" // null when the AI is not available
}
```

---

### POST `/hs/ask/`
**Description**: Ask a question about HS codes

**Authentication**: Required

**Request Body**:
```json
{ "question": "What is the import policy for 71069221?", "schedule_type": "import" }
```

**Response**:
```json
{
  "answer": "…",
  "sources": [], // the same shape as in /ask
  "next_questions": ["…"], // written by the AI, 0 to 3. Also in /ask and /hs/analyze/
  "policies": [ // from the schedule, not the AI: one for each eight-digit code in the question, at most 5
    {
      "hs_code": "71069221",
      "path": "Silver … > Bar: Containing 99.9 percent or more by weight of silver",
      "schedule_type": "import",
      "policy": "Restricted",
      "policy_conditions": "…",
      "notification": "17/2026-27",
      "notification_date": "16/05/2026",
      "status": "restricted",
      "message": "…",
      "requirements": []
    }
  ]
}
```

---

### GET `/hs/chapter/{chapter_number}/`
**Description**: The headings of one chapter, with an overview by the AI

**Authentication**: Required

**Query Parameters**: `schedule_type`: `import` (default) or `export`

**Response**:
```json
{
  "chapter": 85,
  "overview": "…", // null when the AI is not available
  "codes": [ // the chapter (two digits) and its four-digit headings
    { "hs_code": "8504", "description": "…", "policy": null }
  ]
}
```

A chapter that does not exist gives `200` with an empty `codes` list.

---

### POST `/hs/analyze/`
**Description**: Explains the policy of one HS code

**Authentication**: Required

**Request Body**:
```json
{ "hs_code": "71069221", "schedule_type": "import" }
```

**Response**:
```json
{
  "hs_code": "71069221",
  "description": "…",
  "policy": "Restricted",
  "policy_conditions": "…",
  "ai_explanation": "…",
  "sources": [],              // same form as in /ask
  "next_questions": ["…"]
}
```

A code that is not in the schedule gives 404. The result is not saved in History.

---

## 4. Compliance Report

### POST `/hs/compliance/`
**Authentication**: Required

```json
{
  "description": "folding umbrella with telescopic shaft",
  "hs_code": "66019100", // Optional, eight digits. Chosen from the description when empty.
  "schedule_type": "import"
}
```

**Response** (shortened):
```json
{
  "hs_code": "66019100",
  "path": "Umbrellas and sun umbrellas ... > Having a telescopic shaft",
  "schedule_type": "import",
  "code_reason": null, // Why the AI chose the code
  "alternatives": [],
  "policy": "Restricted",
  "policy_conditions": "However, import is \"Free\" where the CIF value is Rs.100 and above per piece.",
  "notification": "57/2025-26",
  "notification_date": "05/02/2026",
  "status": "restricted", // free | conditions | restricted | prohibited | unknown
  "message": "The schedule marks this code as Restricted...",
  "requirements": ["Minimum price"],
  "not_checked": ["Customs duty, GST and cess rates"],
  "summary": "...", // AI text, null when the AI is unavailable
  "sources": []
}
```

`status`, `message` and `requirements` come from the official schedule, not from the AI.
Returns `404` when no eight-digit code matches.

---

## 5. Private Documents

A user can only see, search and delete their own documents.

| Request | Result |
|---------|--------|
| GET `/documents` | List of `{id, filename, page_count, created_at}` |
| POST `/documents` | Upload one PDF as the form field `file`. Returns `201`, or `400` with the reason |
| DELETE `/documents/{id}` | Deletes one document and its text (`204`) |
| DELETE `/documents` | Deletes all of them (`204`) |

Limits: 10 MB, 100 pages, 20 documents per user, no scanned PDFs.

---

## 6. History

Chat answers, HS questions, predictions and compliance reports are saved automatically.

| Request | Result |
|---------|--------|
| GET `/history` | Newest 100 as `{id, kind, title, created_at}` |
| GET `/history?export=1` | Everything, with the full `result` |
| GET `/history/{id}` | One entry with its `result` |
| DELETE `/history/{id}` | Deletes one entry (`204`) |
| DELETE `/history` | Deletes all of them (`204`) |

---

## Error Handling

Errors have one message in `detail`:
```json
{ "detail": "HS code not found in this schedule." }
```

When a field is not valid (400), the messages are listed under its name:
```json
{ "query": ["This field is required."] }
```

An upload that is refused returns a list of messages.

| HTTP status | Meaning |
|---|---|
| 400 | A field or file is not valid |
| 401 | No sign-in token, or it is not valid |
| 404 | Not found, or it belongs to another user |
| 429 | A limit was reached. `detail` says which one |
| 503 | The AI service is starting or not available. Try again in a minute |

---

## Rate Limits

Each user can send 20 requests a minute, and 50 AI requests a day (`DAILY_AI_LIMIT`), counted until midnight Indian time.
`/ask` and every `/hs/` endpoint use the AI. Requests that fail do not count towards the day.
Over a limit, the answer is `429` with a message in `detail`.

---

## Webhook

### POST `/webhooks/clerk`
Only for Clerk, which signs each message. After `user.deleted`, the backend deletes that user's history, documents and daily count.

| HTTP status | Meaning |
|---|---|
| 204 | Accepted |
| 401 | The signature is missing, wrong or older than five minutes |
| 503 | `CLERK_WEBHOOK_SECRET` is not set |

---

## Version

The version is part of the address: `/api/v1/...`. There is only `v1`.
