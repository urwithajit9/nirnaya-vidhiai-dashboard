# Nirnayo Compliance Platform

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

**Nirnayo** is an enterprise-grade, AI-powered compliance intelligence platform designed specifically for international trade, customs clearance, and regulatory compliance workflows. It combines:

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
- Optional answers from your own uploaded PDFs

### 2. **HS Code Explorer**
- **Predict Mode**: ML-based HS Code prediction from product descriptions
- **Search Mode**: Semantic search across HS Code database
- **Ask Mode**: Conversational queries about specific codes
- **Chapter Mode**: Browse complete chapter details
- Duty breakdown (BCD, IGST, SWS) per prediction
- Policy status indicators (Free/Restricted/Prohibited)
- Country-specific import/export flows

### 3. **Compliance Report**
- Official import or export policy, conditions and notification for one HS code
- Status taken from the schedule, never from the AI
- Lists what was not checked, such as duty rates

### 4. **My Documents**
- Private PDFs up to 10 MB and 100 pages; scanned PDFs are not supported yet
- Only the text is stored, and only its owner can search it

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
│  │  Documents   │  │   History    │  │  Settings    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ REST API (JWT Auth)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend API Layer (Django)                │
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
│  │  /documents  │  │   /history   │  │   /system    │     │
│  │  Endpoints   │  │  Endpoints   │  │   Status     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
            ┌───────────────┼───────────────┐
            ▼               ▼               ▼
┌──────────────────┐ ┌─────────────┐ ┌─────────────────┐
│  Vector Database │ │  PostgreSQL │ │  LLM Service    │
│  (Embeddings)    │ │  (Metadata) │ │  (Qwen2.5-3B)   │
│  - pgvector      │ │             │ │                 │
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
- **Django + Django REST Framework** - REST API
- **Python 3.11+**
- **Pydantic v2** - Request/Response Validation
- **SQLAlchemy** - ORM
- **Alembic** - Database Migrations
- **PostgreSQL** - Primary Database
- **Redis** - Caching Layer

### **AI/ML Stack**
- **LangChain** - RAG Pipeline Orchestration
- **Qwen2.5-3B-Instruct on Modal (vLLM)** - LLM service
- **Sentence Transformers** - Embedding Generation
- **PostgreSQL + pgvector** - Vector Database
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
nirnaya-vidhiai-dashboard/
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
│   │   ├── DocumentsPage.tsx
│   │   ├── ChatPage.tsx
│   │   ├── HistoryPage.tsx
│   │   ├── SystemStatusPage.tsx
│   │   ├── SettingsPage.tsx
│   │   ├── SignInPage.tsx
│   │   └── SignUpPage.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useUserData.ts
│   │   └── use-toast.ts
│   ├── types/              # TypeScript type definitions
│   │   ├── hs.ts
│   │   ├── userData.ts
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
cd nirnaya-vidhiai-dashboard

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Configure environment variables
# Fill in the values: evnx set --fill, or edit .env.local
```

### Environment Variables

Create a `.env.local` file in the project root, or download the shared one with `evnx cloud pull`:

```env
# Clerk Authentication
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxx

# Backend API
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### Development Server

```bash
# Start dev server with hot reload
npm run dev

# Open http://localhost:8080
```

### Build for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

### Deploy to Cloudflare

Deploy the backend first. The site runs as a Cloudflare Worker that only serves files, set up in `wrangler.jsonc`.
In Cloudflare, create an application from this repository with these settings:

| Setting | Value |
|---|---|
| Build command | `npm ci && npm run build` |
| Deploy command | `npx wrangler deploy` |
| `SKIP_DEPENDENCY_INSTALL` | `true` (the repository also has a Bun lock file) |
| `NODE_VERSION` | `22` |
| `VITE_CLERK_PUBLISHABLE_KEY` | `pk_test_` key for testing, `pk_live_` key for the public launch |
| `VITE_API_BASE_URL` | `https://vidhiai-in--nirnayo-api.modal.run` |

Add the last four as build variables, and build again after changing one. The backend only accepts sites
listed in its `CORS_ALLOWED_ORIGINS`, so add the exact address of this one. For the public launch, add
`nirnayo.in` as a custom domain and create a production instance for it in Clerk.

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
| `/api/v1/hs/compliance/` | POST | Compliance report |
| `/api/v1/history` | GET/DELETE | List or delete saved results |
| `/api/v1/documents` | GET/POST/DELETE | List, upload or delete private PDFs |
| `/api/v1/system/status` | GET | System health check |

---

## ⚙️ Environment Configuration

### Clerk Authentication Setup

1. Create a Clerk application at [clerk.com](https://clerk.com)
2. Enable **Email & Password** authentication
3. Copy **Publishable Key** to `.env.local`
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

### **Compliance Report**

Describe a product or enter an eight-digit HS code. The report shows the official policy, its
conditions, an AI summary with sources, and what was not checked.

### **My Documents**

Upload a PDF, then turn on "Use my documents" in the chat.

### **History and Settings**

Results are saved to History. Settings can download or delete them.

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
- [x] Backend API integration
- [x] Error handling and loading states

### **Phase 2: Backend Integration**
- [ ] Django backend deployment
- [x] Vector database setup (pgvector)
- [x] LLM integration (Qwen2.5-3B)
- [x] Private document upload
- [x] HS Code prediction
- [x] Compliance report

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

© 2024 Nirnayo Compliance Platform. This software and associated documentation files are proprietary and confidential.

---

## 🔗 Links

- **Documentation**: [docs/](./docs/)
- **API Reference**: [docs/API.md](./docs/API.md)
- **Clerk Setup**: [Authentication Guide](./docs/CLERK_SETUP.md)
- **Deployment**: [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

---

## 📧 Support

For technical support or queries:
- Website: [nirnayo.in](https://nirnayo.in)

---

**Built with ❤️ for the Indian trade compliance community**