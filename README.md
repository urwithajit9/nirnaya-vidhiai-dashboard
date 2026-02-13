# Nirnaya Compliance Platform

### *Powered by Vidhi-AI*
**AI-Driven Trade Compliance & HS Code Intelligence System**

![Version](https://img.shields.io/badge/version-1.0.0--beta-blue)
![License](https://img.shields.io/badge/license-Proprietary-red)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript)

---

## 📋 Table of Contents
- [Overview](#overview)
- [Core Features](#core-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Environment Configuration](#environment-configuration)
- [Features in Detail](#features-in-detail)
- [Development Roadmap](#development-roadmap)
- [Contributing](#contributing)

---

## 🎯 Overview

**Nirnaya** is an enterprise-grade, AI-powered compliance intelligence platform designed specifically for international trade, customs clearance, and regulatory compliance workflows. It combines:

- **RAG (Retrieval-Augmented Generation)** for context-aware regulatory Q&A
- **ML-powered HS Code Classification** with confidence scoring
- **Document Intelligence** for policy circulars, notifications, and standards
- **Real-time Compliance Analysis** for import/export operations

The platform serves **importers, exporters, customs brokers, compliance officers, and trade consultants** dealing with:
- Indian DGFT (Directorate General of Foreign Trade) regulations
- BIS (Bureau of Indian Standards) certifications
- Customs notifications and duty structures
- HS Code (Harmonized System) tariff classifications
- Country-specific trade restrictions and licensing requirements

---

## 🚀 Core Features

### 1. **AI Legal Chat Assistant** (RAG-Powered)
- Natural language queries about trade policies, duties, regulations
- Citation-backed responses with source references
- Semantic search across public knowledge base (DGFT circulars, customs notifications)
- Private document upload for user-specific compliance knowledge
- Context-aware filtering (Global/User/Both)

### 2. **HS Code Explorer**
- **Predict Mode**: ML-based HS Code prediction from product descriptions
- **Search Mode**: Semantic search across HS Code database
- **Ask Mode**: Conversational queries about specific codes
- **Chapter Mode**: Browse complete chapter details
- Duty breakdown (BCD, IGST, SWS) per prediction
- Policy status indicators (Free/Restricted/Prohibited)
- Country-specific import/export flows

### 3. **Compliance Analysis Engine**
- AI-powered risk assessment for import/export transactions
- Multi-factor verification (product, origin, HS code, restrictions)
- Verdict system: CLEAR/HOLD/REJECT with confidence scores
- Citation engine linking to applicable circulars and regulations
- Privacy modes: Public/Private Keep/Private Discard

### 4. **Document Vault**
- Secure PDF/DOCX upload with OCR processing
- Public vs Private knowledge segregation
- Automatic vectorization and embedding generation
- Document status tracking (Processing/Ready/Failed)
- User-level access control

### 5. **System Health Dashboard**
- Real-time backend connectivity monitoring
- Data freshness indicators (Circulars, HS Data)
- Service health metrics (Vector DB, OCR, Embeddings)
- Cold-start detection with manual wake-up capability

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React + Vite)                 │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Compliance │  │  HS Explorer │  │  RAG Chat    │     │
│  │   Analysis   │  │  (4 Modes)   │  │  Assistant   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Vault       │  │   History    │  │  Settings    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ REST API (JWT Auth)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend API Layer (FastAPI)               │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐│
│  │  Auth Middleware (Clerk JWT Verification)              ││
│  └────────────────────────────────────────────────────────┘│
│                            │                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  /compliance │  │   /hs        │  │    /ask      │     │
│  │  Endpoints   │  │  Endpoints   │  │   Endpoint   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   /vault     │  │  /preferences│  │   /system    │     │
│  │  Endpoints   │  │  Endpoints   │  │   Status     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
            ┌───────────────┼───────────────┐
            ▼               ▼               ▼
┌──────────────────┐ ┌─────────────┐ ┌─────────────────┐
│  Vector Database │ │  PostgreSQL │ │  LLM Service    │
│  (Embeddings)    │ │  (Metadata) │ │  (Claude/GPT)   │
│  - FAISS/Qdrant  │ │             │ │                 │
└──────────────────┘ └─────────────┘ └─────────────────┘
            │               │
            ▼               ▼
┌──────────────────┐ ┌─────────────────┐
│  Object Storage  │ │  Task Queue     │
│  (PDF/DOCX)      │ │  (Celery/Modal) │
└──────────────────┘ └─────────────────┘
```

---

## 🛠️ Tech Stack

### **Frontend**
- **React 18.3** - UI Library
- **TypeScript 5.5** - Type Safety
- **Vite** - Build Tool & Dev Server
- **TanStack Query (React Query)** - Server State Management
- **React Router v6** - Client-side Routing
- **Framer Motion** - Animations
- **Tailwind CSS** - Styling Framework
- **Shadcn/UI** - Component Library
- **Clerk** - Authentication & User Management
- **Lucide React** - Icon System

### **Backend** (To be integrated)
- **FastAPI** - REST API Framework
- **Python 3.11+**
- **Pydantic v2** - Request/Response Validation
- **SQLAlchemy** - ORM
- **Alembic** - Database Migrations
- **PostgreSQL** - Primary Database
- **Redis** - Caching Layer

### **AI/ML Stack**
- **LangChain** - RAG Pipeline Orchestration
- **OpenAI API / Anthropic Claude API** - LLM Services
- **Sentence Transformers** - Embedding Generation
- **FAISS / Qdrant** - Vector Database
- **Modal** - Serverless GPU Compute (for OCR, Embeddings)
- **PyPDF2 / Unstructured** - Document Parsing
- **pytesseract** - OCR Engine

### **Infrastructure**
- **Docker** - Containerization
- **Modal Functions** - Serverless Backend Functions
- **AWS S3 / MinIO** - Object Storage
- **GitHub Actions** - CI/CD
- **Sentry** - Error Tracking
- **Prometheus + Grafana** - Monitoring

---

## 📁 Project Structure

```
nirnaya-compliance-platform/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Shadcn components
│   │   ├── AppHeader.tsx
│   │   ├── AppSidebar.tsx
│   │   ├── DashboardLayout.tsx
│   │   ├── LandingNavbar.tsx
│   │   └── LandingFooter.tsx
│   ├── pages/              # Route components
│   │   ├── LandingPage.tsx
│   │   ├── CompliancePage.tsx
│   │   ├── HSExplorerPage.tsx
│   │   ├── VaultPage.tsx
│   │   ├── ChatPage.tsx
│   │   ├── HistoryPage.tsx
│   │   ├── SystemStatusPage.tsx
│   │   ├── SettingsPage.tsx
│   │   ├── SignInPage.tsx
│   │   └── SignUpPage.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useAnalysis.ts
│   │   ├── usePreferences.ts
│   │   └── use-toast.ts
│   ├── services/           # API service layer
│   │   ├── analysisService.ts
│   │   ├── vaultService.ts
│   │   └── preferenceService.ts
│   ├── types/              # TypeScript type definitions
│   │   ├── analysis.ts
│   │   ├── hs.ts
│   │   ├── vault.ts
│   │   ├── preferences.ts
│   │   └── system.ts
│   ├── lib/                # Utility functions
│   │   ├── api.ts
│   │   ├── utils.ts
│   │   └── constants.ts
│   ├── utils/              # Helper functions
│   │   └── format.ts
│   ├── App.tsx             # Root component with routing
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
│   ├── favicon.ico
│   └── logo.svg
├── docs/                   # Documentation
│   ├── API.md
│   ├── DEPLOYMENT.md
│   └── DEVELOPMENT.md
├── .env.example
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## 🚦 Getting Started

### Prerequisites
- **Node.js** >= 18.x
- **npm** or **yarn** or **pnpm**
- **Clerk Account** (for authentication)
- **Backend API** (see API Documentation)

### Installation

```bash
# Clone repository
git clone <repository-url>
cd nirnaya-compliance-platform

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Configure environment variables
# Edit .env with your API keys
```

### Environment Variables

Create a `.env` file in the project root:

```env
# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxx

# Backend API
VITE_API_BASE_URL=https://api.nirnaya.io

# Optional: Feature Flags
VITE_ENABLE_COMPLIANCE_ANALYSIS=true
VITE_ENABLE_HS_EXPLORER=true
```

### Development Server

```bash
# Start dev server with hot reload
npm run dev

# Open http://localhost:5173
```

### Build for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

---

## 📖 API Documentation

See [docs/API.md](./docs/API.md) for complete REST API reference including:

- Authentication flow
- All endpoint specifications
- Request/Response schemas
- Error handling
- Rate limiting

**Quick Reference:**

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/ask` | POST | RAG Chat query |
| `/api/v1/hs/predict/` | POST | HS Code prediction |
| `/api/v1/hs/search/` | POST | HS Code search |
| `/api/v1/hs/ask/` | POST | Conversational HS query |
| `/api/v1/hs/chapter/{id}` | GET | Get chapter details |
| `/api/v1/compliance/analyze` | POST | Run compliance analysis |
| `/api/v1/compliance/history` | GET | Get analysis history |
| `/api/v1/vault/upload` | POST | Upload document |
| `/api/v1/vault/documents` | GET | List user documents |
| `/api/v1/system/status` | GET | System health check |
| `/api/v1/system/wakeup` | POST | Wake up cold-started services |
| `/api/v1/preferences` | GET/PUT | User preferences |

---

## ⚙️ Environment Configuration

### Clerk Authentication Setup

1. Create a Clerk application at [clerk.com](https://clerk.com)
2. Enable **Email & Password** authentication
3. Copy **Publishable Key** to `.env`
4. Configure **JWT Template** in Clerk Dashboard:
   ```json
   {
     "userId": "{{user.id}}",
     "email": "{{user.primary_email_address}}",
     "firstName": "{{user.first_name}}",
     "lastName": "{{user.last_name}}"
   }
   ```

### Backend API Configuration

The frontend expects a REST API at `VITE_API_BASE_URL` with:
- JWT authentication (Bearer tokens from Clerk)
- CORS enabled for your frontend domain
- All endpoints documented in [docs/API.md](./docs/API.md)

---

## 🎨 Features in Detail

### **RAG Chat Assistant**

The chat interface provides:
- **Context Filtering**: Choose between Global knowledge (DGFT circulars), User knowledge (your uploads), or Both
- **Citations**: Every answer includes source references with document IDs, titles, and snippets
- **Chunk Visualization**: See exact text chunks retrieved from the vector database
- **Streaming Responses**: Real-time answer generation
- **Follow-up Questions**: Maintains conversation context

**Use Cases:**
- "What are the latest restrictions on lithium battery imports?"
- "Do I need a BIS license for importing solar panels from China?"
- "What is the BCD rate for HS Code 8541?"

### **HS Code Explorer - 4 Modes**

#### Mode 1: **Predict**
- Enter product description → Get top 5 HS Code predictions
- Confidence scores for each prediction
- Policy status (Free/Restricted/Prohibited)
- Duty breakdown (BCD, IGST, SWS)
- Explainability: "Why this code?" reasoning
- Country-of-origin consideration

#### Mode 2: **Search**
- Keyword search across HS Code database
- Semantic matching (e.g., "smartphone" matches "cellular telephone")
- AI-generated search summary
- Expandable results with full descriptions

#### Mode 3: **Ask**
- Conversational queries about HS Codes
- "What HS Code should I use for wireless earbuds?"
- "How to differentiate between 8517 and 8518?"

#### Mode 4: **Chapter**
- Browse full chapter (01-99)
- Chapter overview and notes
- Complete code listing within chapter

### **Compliance Analysis**

Multi-step verification process:
1. **Product Analysis**: Description, specifications, use case
2. **HS Code Validation**: Verify against provided or predicted code
3. **Origin Screening**: Country-specific restrictions and licensing
4. **Policy Check**: Cross-reference with DGFT circulars, BIS standards
5. **Risk Scoring**: ML-based risk assessment (0-100)
6. **Verdict Generation**: CLEAR/HOLD/REJECT with reasoning

**Output:**
- Overall verdict with confidence score
- Checklist of compliance requirements (✓/✗/⏳)
- Cited circular references
- Source chunks from knowledge base
- Recommended actions

### **Document Vault**

Upload and manage compliance documents:

**Upload Modes:**
- **Public**: Adds to global knowledge base (requires admin approval)
- **Private Keep**: User-only access, persists after session
- **Private Discard**: Temporary, deleted after session

**Processing Pipeline:**
1. Upload → PDF/DOCX validation
2. OCR (if scanned) → Extract text
3. Chunking → Split into semantic sections
4. Embedding → Generate vector representations
5. Indexing → Store in vector database
6. Ready → Available for RAG queries

**Status Indicators:**
- ⏳ Processing: OCR and embedding in progress
- ✓ Ready: Available for search
- ✗ Failed: Error during processing

---

## 🗺️ Development Roadmap

### **Phase 1: MVP (Current)**
- [x] Core UI/UX with Tailwind + Shadcn
- [x] Clerk authentication integration
- [x] API service layer structure
- [x] HS Explorer 4 modes (frontend)
- [x] RAG Chat interface
- [x] Document vault UI
- [x] System status dashboard
- [ ] Backend API integration
- [ ] Error handling and loading states

### **Phase 2: Backend Integration**
- [ ] FastAPI backend deployment
- [ ] Vector database setup (FAISS/Qdrant)
- [ ] LLM integration (Claude/GPT)
- [ ] Document processing pipeline
- [ ] HS Code prediction model
- [ ] Compliance analysis engine

### **Phase 3: Advanced Features**
- [ ] Consortium-specific regulations
- [ ] Multi-language support (Hindi, Gujarati, Tamil)
- [ ] Export compliance module
- [ ] Duty calculator with exemptions
- [ ] PDF report generation
- [ ] Email notifications
- [ ] Audit trail and logging

### **Phase 4: Enterprise**
- [ ] Multi-tenancy support
- [ ] Role-based access control (RBAC)
- [ ] Custom knowledge bases per organization
- [ ] API access for integrations
- [ ] SLA monitoring and alerts
- [ ] White-label customization

---

## 🤝 Contributing

### Development Guidelines

1. **Code Style**: Follow ESLint + Prettier configuration
2. **TypeScript**: Strict mode enabled, avoid `any` types
3. **Components**: Use functional components with hooks
4. **Naming**: PascalCase for components, camelCase for functions
5. **Commits**: Conventional commits format

### Adding New Features

1. Create feature branch: `git checkout -b feature/your-feature`
2. Implement with proper TypeScript types
3. Add error handling and loading states
4. Update documentation
5. Submit PR with description

---

## 📄 License

Proprietary - All Rights Reserved

© 2024 Nirnaya Compliance Platform. This software and associated documentation files are proprietary and confidential.

---

## 🔗 Links

- **Documentation**: [docs/](./docs/)
- **API Reference**: [docs/API.md](./docs/API.md)
- **Clerk Setup**: [Authentication Guide](./docs/CLERK_SETUP.md)
- **Deployment**: [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

---

## 📧 Support

For technical support or queries:
- Email: support@nirnaya.io
- Documentation: [docs.nirnaya.io](https://docs.nirnaya.io)

---

**Built with ❤️ for the Indian trade compliance community**