# Nirnaya API Documentation

## Base URL
```
Production: https://api.nirnaya.io/api/v1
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
4. [Compliance Analysis](#4-compliance-analysis)
5. [Document Vault](#5-document-vault)
6. [User Preferences](#6-user-preferences)
7. [History & Analytics](#7-history--analytics)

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

### POST `/system/wakeup`
**Description**: Wake up cold-started backend services

**Authentication**: Required

**Request Body**:
```json
{
  "services": ["modal", "vector_db", "llm"] // Optional, wakes all if empty
}
```

**Response**:
```json
{
  "message": "Services warming up",
  "estimated_ready_time": 30, // seconds
  "status": {
    "modal": "starting",
    "vector_db": "online",
    "llm": "starting"
  }
}
```

**Status Codes**:
- `200`: Wakeup initiated
- `429`: Too many wakeup requests (rate limited)

---

## 2. RAG Chat

### POST `/ask`
**Description**: Ask a question using RAG (Retrieval-Augmented Generation)

**Authentication**: Required

**Request Body**:
```json
{
  "query": "What are the BIS standards for importing solar panels?",
  "top_k": 8, // Number of chunks to retrieve
  "context_filter": "all", // "global" | "user" | "all"
  "hs_code": "8541" // Optional: restrict to specific HS code
}
```

**Response**:
```json
{
  "answer": "BIS standards for solar panels (HS Code 8541)...",
  "citations": [
    {
      "circular_id": "DGFT-2024-001",
      "title": "Policy Circular No. 01/2024-25",
      "snippet": "All imports of solar photovoltaic cells...",
      "pdf_url": "https://dgft.gov.in/..."
    }
  ],
  "chunks": [
    {
      "document_id": "doc_xyz123",
      "chunk_text": "Solar panels under HS Code 8541...",
      "similarity": 0.89
    }
  ],
  "tokens_used": 1250,
  "latency_ms": 2340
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

## 4. Compliance Analysis

### POST `/compliance/analyze`
**Description**: Run full compliance analysis for import/export transaction

**Authentication**: Required

**Request Body**:
```json
{
  "product_name": "Solar Inverter - 5kW Capacity",
  "description": "Grid-tied solar inverter with MPPT charge controller, Wi-Fi monitoring, IP65 rated enclosure, 230V AC output",
  "hs_code": "8504.40.90", // Optional - will predict if not provided
  "country_of_origin": "CN",
  "quantity": 500,
  "unit_value": 450.00, // USD
  "schedule_type": "import",
  "importer_details": {
    "name": "Green Energy Solutions Pvt Ltd",
    "iec_code": "0506012345",
    "pan": "AAACG1234F"
  },
  "pdf_context_ids": ["doc_abc123", "doc_xyz789"], // Optional: Include specific uploaded documents
  "privacy_mode": "public" // "public" | "private_keep" | "private_discard"
}
```

**Response**:
```json
{
  "analysis_id": "ANL_20260213_001",
  "verdict": "HOLD", // "CLEAR" | "HOLD" | "REJECT"
  "confidence_score": 0.87,
  "risk_score": 45, // 0-100, higher = more risk
  "checklist": [
    {
      "item": "HS Code Validation",
      "status": "pass" // "pass" | "fail" | "pending"
    },
    {
      "item": "BIS Certification Required",
      "status": "pending"
    },
    {
      "item": "Import License Check",
      "status": "pass"
    },
    {
      "item": "Country Origin Restrictions",
      "status": "pass"
    },
    {
      "item": "Anti-Dumping Duty Applicable",
      "status": "fail"
    }
  ],
  "citations": [
    {
      "circular_id": "DGFT-2024-056",
      "title": "BIS Certification for Solar Inverters",
      "snippet": "All solar inverters with capacity exceeding 1kW require BIS certification...",
      "pdf_url": "https://dgft.gov.in/..."
    }
  ],
  "source_chunks": [
    {
      "document_id": "dgft_circular_2024_056",
      "chunk_text": "Solar inverters classified under HS 8504.40 must comply with IS 61683...",
      "similarity": 0.92
    }
  ],
  "estimated_duty": {
    "bcd": 10.0,
    "bcd_amount": 22500.00,
    "igst": 12.0,
    "igst_amount": 27900.00,
    "sws": 10.0,
    "sws_amount": 2250.00,
    "total": 52650.00,
    "currency": "USD"
  },
  "recommendations": [
    "Obtain BIS certification before shipment (IS 61683)",
    "Verify origin certificate from Chinese supplier",
    "Check for anti-dumping duty applicability",
    "Estimated clearance time: 5-7 business days"
  ],
  "created_at": "2026-02-13T14:30:00Z"
}
```

**Status Codes**:
- `200`: Analysis complete
- `400`: Invalid input data
- `401`: Authentication required
- `422`: Validation error (missing required fields)
- `429`: Rate limit (max 10 analyses per hour)

---

### GET `/compliance/history`
**Description**: Get user's compliance analysis history

**Authentication**: Required

**Query Parameters**:
- `limit`: Number of results (default: 50, max: 100)
- `offset`: Pagination offset
- `verdict`: Filter by verdict ("CLEAR", "HOLD", "REJECT")
- `start_date`: ISO date string
- `end_date`: ISO date string

**Response**:
```json
{
  "total": 127,
  "results": [
    {
      "analysis_id": "ANL_20260213_001",
      "product_name": "Solar Inverter - 5kW Capacity",
      "verdict": "HOLD",
      "confidence_score": 0.87,
      "risk_score": 45,
      "created_at": "2026-02-13T14:30:00Z"
    },
    {
      "analysis_id": "ANL_20260212_045",
      "product_name": "Lithium Battery Pack",
      "verdict": "REJECT",
      "confidence_score": 0.95,
      "risk_score": 89,
      "created_at": "2026-02-12T10:15:00Z"
    }
  ]
}
```

---

### GET `/compliance/analysis/{analysis_id}`
**Description**: Get detailed results for a specific analysis

**Authentication**: Required

**Path Parameters**:
- `analysis_id`: Analysis ID from history

**Response**: Same as POST `/compliance/analyze` response

**Status Codes**:
- `200`: Success
- `404`: Analysis not found
- `403`: Unauthorized (not your analysis)

---

## 5. Document Vault

### POST `/vault/upload`
**Description**: Upload PDF/DOCX document for vectorization

**Authentication**: Required

**Request**: Multipart form data
```
file: <binary PDF/DOCX>
upload_mode: "public" | "private_keep" | "private_discard"
tags: ["solar", "policy", "2024"] // Optional
description: "Custom description" // Optional
```

**Response**:
```json
{
  "document_id": "doc_abc123",
  "filename": "DGFT_Circular_2024_056.pdf",
  "status": "processing", // "processing" | "ready" | "failed"
  "upload_mode": "public",
  "task_id": "task_xyz789", // For status tracking
  "estimated_processing_time": 45, // seconds
  "uploaded_at": "2026-02-13T14:30:00Z"
}
```

**Status Codes**:
- `202`: Accepted for processing
- `400`: Invalid file format
- `413`: File too large (max 50MB)
- `429`: Upload limit exceeded (10/day for free tier)

---

### GET `/vault/documents`
**Description**: List user's uploaded documents

**Authentication**: Required

**Query Parameters**:
- `visibility`: Filter by upload mode
- `status`: Filter by processing status
- `limit`, `offset`: Pagination

**Response**:
```json
{
  "total": 23,
  "documents": [
    {
      "document_id": "doc_abc123",
      "filename": "DGFT_Circular_2024_056.pdf",
      "upload_mode": "public",
      "status": "ready",
      "pages": 12,
      "chunks_generated": 87,
      "file_size_mb": 2.4,
      "uploaded_at": "2026-02-13T14:30:00Z",
      "processed_at": "2026-02-13T14:31:15Z"
    }
  ]
}
```

---

### GET `/vault/documents/{document_id}/status`
**Description**: Check processing status of uploaded document

**Authentication**: Required

**Response**:
```json
{
  "document_id": "doc_abc123",
  "status": "processing",
  "progress": 65, // Percentage
  "stage": "embedding_generation", // "ocr" | "chunking" | "embedding_generation" | "indexing"
  "chunks_processed": 56,
  "total_chunks": 87,
  "eta_seconds": 15
}
```

---

### DELETE `/vault/documents/{document_id}`
**Description**: Delete an uploaded document

**Authentication**: Required

**Response**:
```json
{
  "message": "Document deleted successfully",
  "document_id": "doc_abc123",
  "vectors_removed": 87
}
```

**Status Codes**:
- `200`: Deleted
- `404`: Document not found
- `403`: Cannot delete (not owner or public document locked)

---

## 6. User Preferences

### GET `/preferences`
**Description**: Get user preferences

**Authentication**: Required

**Response**:
```json
{
  "theme": "dark", // "light" | "dark" | "system"
  "notifications_enabled": true,
  "language": "en", // "en" | "hi" | "gu"
  "system_alerts": true,
  "response_length": "medium", // "concise" | "medium" | "detailed"
  "tone": "formal", // "casual" | "formal" | "technical"
  "default_context_filter": "all",
  "auto_save_analyses": true
}
```

---

### PUT `/preferences`
**Description**: Update user preferences

**Authentication**: Required

**Request Body**: Partial update allowed
```json
{
  "theme": "dark",
  "notifications_enabled": false
}
```

**Response**: Updated preferences object (same as GET response)

---

## 7. History & Analytics

### GET `/analytics/usage`
**Description**: Get user usage statistics

**Authentication**: Required

**Query Parameters**:
- `period`: "day" | "week" | "month" | "year"

**Response**:
```json
{
  "period": "month",
  "analyses_count": 47,
  "hs_predictions": 123,
  "chat_queries": 89,
  "documents_uploaded": 12,
  "api_calls": 342,
  "tokens_consumed": 125000,
  "top_hs_codes": [
    {"code": "8541", "count": 23},
    {"code": "8504", "count": 18}
  ],
  "top_countries": [
    {"code": "CN", "count": 67},
    {"code": "US", "count": 45}
  ]
}
```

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

API_BASE = "https://api.nirnaya.io/api/v1"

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