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
import { useAuth } from "@clerk/clerk-react";

const { getToken } = useAuth();
const token = await getToken();
```

---

## API Endpoints

### Table of Contents
1. [Authentication & System](#1-authentication--system)
2. [RAG Chat](#2-rag-chat)
3. [HS Code Explorer](#3-hs-code-explorer)
4. [Compliance Report](#4-compliance-report)
5. [Private Documents](#5-private-documents)
6. [History](#6-history)

---

## 1. Authentication & System

### GET `/system/status`
**Description**: Get system health and data freshness indicators

**Authentication**: Optional (returns limited info if not authenticated)

**Response**:
```json
{
  "circulars_last_updated": "2026-02-10T00:00:00Z",
  "hs_data_last_updated": "2026-02-09T00:00:00Z",
  "vector_index_size": 238912,
  "modal_workers_online": true,
  "backend_status": "online",
  "services": {
    "vector_db": "operational",
    "llm_service": "operational",
    "ocr_pipeline": "operational",
    "embedding_service": "operational"
  }
}
```

**Status Codes**:
- `200`: Success
- `503`: Service unavailable (cold start)

---

## 2. RAG Chat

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
      "doc_level": "circular", // "private" for the user's own PDFs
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
**Description**: Predict HS Code from product description

**Authentication**: Required

**Request Body**:
```json
{
  "description": "Wireless Bluetooth earbuds with active noise cancellation, USB-C charging case, 24-hour battery life",
  "schedule_type": "import", // "import" | "export"
  "country": "CN" // ISO country code
}
```

**Response**:
```json
{
  "predictions": [
    {
      "hs_code": "8518.30.00",
      "description": "Headphones and earphones, whether or not combined with a microphone",
      "confidence": 0.94,
      "policy_status": "free", // "free" | "restricted" | "prohibited"
      "duties": {
        "bcd": 10.0, // Basic Customs Duty %
        "igst": 18.0, // Integrated GST %
        "sws": 10.0 // Social Welfare Surcharge %
      },
      "explainability": [
        "Matches 'earphones' keyword with 98% similarity",
        "Bluetooth connectivity indicates electronic audio equipment",
        "Falls under Chapter 85 (Electrical machinery)"
      ]
    },
    {
      "hs_code": "8517.62.90",
      "description": "Other reception apparatus for radio-telephony",
      "confidence": 0.72,
      "policy_status": "restricted",
      "duties": {
        "bcd": 20.0,
        "igst": 18.0,
        "sws": 10.0
      },
      "explainability": [
        "Wireless communication device",
        "Possible classification as telecommunication equipment"
      ]
    }
  ]
}
```

**Status Codes**:
- `200`: Success
- `400`: Invalid description (too short)
- `401`: Authentication required
- `500`: ML model error

---

### POST `/hs/search/`
**Description**: Search HS Codes by keyword/description

**Authentication**: Required

**Request Body**:
```json
{
  "query": "smartphone accessories",
  "schedule_type": "import",
  "country": "US",
  "top_k": 10
}
```

**Response**:
```json
{
  "results": [
    {
      "hs_code": "8517.70.00",
      "description": "Parts of telephone sets; other apparatus for transmission or reception of voice, images or other data",
      "similarity": 0.87
    },
    {
      "hs_code": "8518.30.00",
      "description": "Headphones and earphones",
      "similarity": 0.79
    }
  ],
  "ai_summary": "Smartphone accessories typically fall under HS Codes 8517.70 (phone parts) or 8518.30 (audio accessories). Classification depends on the specific accessory type."
}
```

---

### POST `/hs/ask/`
**Description**: Ask conversational question about HS Codes

**Authentication**: Required

**Request Body**:
```json
{
  "query": "What's the difference between HS Code 8517 and 8518?",
  "schedule_type": "import"
}
```

**Response**:
```json
{
  "answer": "HS Code 8517 covers telecommunication equipment (phones, modems, routers), while 8518 covers audio equipment (speakers, microphones, headphones)...",
  "related_codes": ["8517", "8518"],
  "sources": ["ITC HS Code Classification Guide"]
}
```

---

### GET `/hs/chapter/{chapter_number}`
**Description**: Get details for a specific HS Code chapter

**Authentication**: Required

**Path Parameters**:
- `chapter_number`: Integer between 01-99

**Response**:
```json
{
  "chapter": 85,
  "title": "Electrical machinery and equipment and parts thereof",
  "overview": "This chapter covers all electrical machinery, apparatus and appliances...",
  "codes": [
    {
      "hs_code": "8501.10.00",
      "description": "Electric motors of an output not exceeding 37.5 W"
    },
    {
      "hs_code": "8501.20.00",
      "description": "Universal AC/DC motors of an output exceeding 37.5 W"
    }
  ],
  "total_codes": 247
}
```

**Status Codes**:
- `200`: Success
- `404`: Invalid chapter number

---

### POST `/hs/analyze/{hs_code}`
**Description**: Get detailed policy analysis for a specific HS Code

**Authentication**: Required

**Path Parameters**:
- `hs_code`: 6-10 digit HS Code

**Request Body**:
```json
{
  "country": "CN",
  "quantity": 1000,
  "unit_value": 25.50, // USD
  "schedule_type": "import"
}
```

**Response**:
```json
{
  "hs_code": "8518.30.00",
  "policy_status": "free",
  "requires_license": false,
  "duties": {
    "bcd": 10.0,
    "bcd_amount": 25500.00,
    "igst": 18.0,
    "igst_amount": 49590.00,
    "sws": 10.0,
    "sws_amount": 2550.00,
    "total_duty": 77640.00
  },
  "restrictions": [],
  "applicable_circulars": [
    {
      "circular_id": "DGFT-2024-023",
      "title": "Import Policy for Audio Equipment",
      "pdf_url": "https://..."
    }
  ],
  "bis_standards": ["IS 13252 Part 1"],
  "recommended_actions": [
    "Apply for BIS registration (if required)",
    "Verify country of origin certificate"
  ]
}
```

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

### Standard Error Response
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Product description must be at least 10 characters",
    "details": {
      "field": "description",
      "constraint": "minLength"
    },
    "request_id": "req_xyz123"
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `AUTHENTICATION_REQUIRED` | 401 | No or invalid auth token |
| `FORBIDDEN` | 403 | No permission to access resource |
| `NOT_FOUND` | 404 | Resource not found |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `SERVICE_UNAVAILABLE` | 503 | Backend service down (cold start) |

---

## Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/ask` | 30 requests | 1 minute |
| `/hs/predict/` | 100 requests | 1 hour |
| `/compliance/analyze` | 10 requests | 1 hour |
| `/vault/upload` | 10 uploads | 1 day (free tier) |
| All others | 1000 requests | 1 hour |

Rate limit headers:
```
X-RateLimit-Limit: 30
X-RateLimit-Remaining: 27
X-RateLimit-Reset: 1644847200
```

---

## Webhooks (Future)

For long-running operations (document processing, batch analysis):

### POST `/webhooks/register`
**Description**: Register a webhook URL for status updates

**Request**:
```json
{
  "url": "https://your-app.com/webhook",
  "events": ["document.ready", "analysis.complete"],
  "secret": "your_webhook_secret"
}
```

---

## SDK Examples

### JavaScript/TypeScript
```typescript
import { useAuth } from "@clerk/clerk-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

async function predictHSCode(description: string) {
  const { getToken } = useAuth();
  const token = await getToken();

  const response = await fetch(`${API_BASE}/api/v1/hs/predict/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
      description,
      schedule_type: "import",
      country: "CN"
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error.message);
  }

  return response.json();
}
```

### Python
```python
import httpx
from clerk import Clerk

API_BASE = "https://vidhiai-in--nirnayo-api.modal.run/api/v1"

async def ask_question(query: str, token: str):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{API_BASE}/ask",
            json={
                "query": query,
                "top_k": 8,
                "context_filter": "all"
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        response.raise_for_status()
        return response.json()
```

---

## API Versioning

- Current version: `v1`
- Version is specified in URL path: `/api/v1/...`
- Breaking changes will increment major version (`v2`, `v3`, etc.)
- Old versions supported for 12 months after deprecation notice

---

## Support

For API-related issues:
- **Email**: api-support@nirnaya.io
- **Status Page**: status.nirnaya.io
- **Changelog**: api.nirnaya.io/changelog

---

**Last Updated**: February 13, 2026