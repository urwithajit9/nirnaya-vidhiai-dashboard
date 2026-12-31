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
- [Theme and Colours](#-theme-and-colours)
- [Development Roadmap](#development-roadmap)
- [Contributing](#contributing)

---

## 🎯 Overview

**Nirnayo** is an enterprise-grade, AI-powered compliance intelligence platform designed specifically for international trade, customs clearance, and regulatory compliance workflows. It combines:

- **RAG (Retrieval-Augmented Generation)** for context-aware regulatory Q&A
- **HS Code Classification** with similarity scores
- **Document Intelligence** for policy circulars, notifications, and standards
- **Real-time Compliance Analysis** for import/export operations

The platform serves **importers, exporters, customs brokers, compliance officers, and trade consultants** dealing with:
- Indian DGFT (Directorate General of Foreign Trade) regulations
- BIS (Bureau of Indian Standards) certifications
- Customs procedures
- HS Code (Harmonized System) tariff classifications
- Country-specific trade restrictions and licensing requirements

---

## 🚀 Core Features

### 1. **Policy Chat**
- Natural language queries about trade policies, duties, regulations
- Citation-backed responses with source references
- Semantic search across public knowledge base (DGFT circulars, customs notifications)
- Official policy from the schedule shown above the AI text when a question has an eight-digit HS code
- Optional answers from your own uploaded PDFs

### 2. **HS Codes**
- **Find a code**: AI-assisted HS Code prediction from product descriptions
- **Search**: Semantic search across HS Code database
- **Ask**: Questions about specific codes
- **Browse**: Browse complete chapter details
- Policy status indicators (Free/Restricted/Prohibited)
- Separate import and export policy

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
- Number of documents, passages and HS codes loaded
- Cold-start detection with manual wake-up capability

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React + Vite)                 │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Compliance  │  │   HS codes   │  │ Policy chat  │     │
│  │  report      │  │  (4 modes)   │  │              │     │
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
┌────────────────────────┐        ┌─────────────────┐
│  PostgreSQL + pgvector │        │  AI service     │
│  Documents, HS codes,  │        │  (Qwen2.5-7B    │
│  history, private text │        │   on Modal)     │
└────────────────────────┘        └─────────────────┘
```

---

## 🛠️ Tech Stack

### **Frontend**
- **React 18.3** - UI Library
- **TypeScript 5.5** - Type Safety
- **Vite** - Build Tool & Dev Server
- **TanStack Query (React Query)** - Server State Management
- **React Router v7** - Client-side Routing
- **next-themes** - Light and dark mode
- **Tailwind CSS** - Styling Framework
- **Shadcn/UI** - Component Library
- **Clerk** - Authentication & User Management
- **Lucide React** - Icon System

### **Backend** (`nirnaya-vidhiai-backend`)
- **Django + Django REST Framework** on Python 3.12
- **PostgreSQL + pgvector** on Supabase
- **Sentence Transformers** (`all-MiniLM-L6-v2`) for embeddings
- **Clerk** tokens checked on every request

### **AI service** (`arthasetu-llm-deepseek`)
- **Qwen2.5-7B-Instruct-AWQ** served by vLLM on a Modal T4 GPU

### **Data pipeline** (`vidhi-ai-nirnaya`)
- PDF text with pypdfium2, scanned pages with Tesseract
- A daily job that loads new DGFT notices and HS policy changes

### **Hosting**
- **Cloudflare Workers** for this site, **Modal** for the backend and AI, **Supabase** for the database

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
│   │   ├── LandingFooter.tsx
│   │   ├── AiAnswer.tsx     # Official policy, AI text and sources
│   │   └── ThemeToggle.tsx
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
│   ├── _headers        # Security headers. Add new outside services here
│   ├── theme.js        # Sets the theme before the first paint
│   ├── favicon.ico
│   ├── favicon.svg     # The logo
│   └── nirnayo.png     # Picture for shared links
├── docs/                   # Documentation
│   └── API.md
├── .env.example
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
└── README.md
```

---

## 🚦 Getting Started

### Prerequisites
- **Node.js** 22 with **npm**
- **Clerk Account** (for authentication)
- **Backend API** (see API Documentation)

### Installation

```bash
# Clone repository
git clone https://github.com/urwithajit9/nirnaya-vidhiai-dashboard.git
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

A merge to `main` goes live at once, and Cloudflare does not run the tests. GitHub runs them on every pull request
(`.github/workflows/tests.yml`), so merge only when the check is green.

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
| `/api/v1/ask` | POST | Policy chat question |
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
2. Enable **Email & Password** and **Google** sign-in. The production instance needs its own Google client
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

### **Policy Chat**

- **Official policy first**: a question with an eight-digit HS code shows its policy from the schedule, and the AI text below it
- **Sources**: numbers in the answer open the passage, with its title, date, page and official PDF
- **Your PDFs**: turn on "Use my documents" to include them
- **Next steps**: each answer suggests up to three questions and a tool to open. The AI writes the first questions, and the rest follow from the official policy. They also appear under HS code answers, reports and History
- Each question is answered on its own. Duty rates are not covered.

### **HS Codes**

- **Find a code**: describe a product and compare up to five codes, with the reason for the first one
- **Search**: by word and by meaning, with a short AI summary
- **Ask**: a question about codes, for import or export
- **Browse**: the headings of a chapter (1 to 98)

### **Compliance Report**

Describe a product or enter an eight-digit HS code. The report shows the official policy, its
conditions, an AI summary with sources, and what was not checked.

### **My Documents**

Upload a PDF, then turn on "Use my documents" in the chat.

### **History and Settings**

Results are saved to History. Settings can download or delete them.

---

## 🎨 Theme and colours

The site follows the device's light or dark setting. The switch in the header, or in Settings, overrides it.

All colours are tokens in `src/index.css`: `:root` holds the light theme and `.dark` the dark one. Components use the
names, such as `bg-card` or `text-primary`, and never fixed colours.

| Token | Use |
|---|---|
| `background`, `card`, `popover` | Surfaces, from back to front |
| `foreground`, `muted-foreground` | Main and secondary text |
| `primary` | Saffron for text, links and icons |
| `saffron`, `saffron-foreground` | Filled buttons and the logo. Too bright for text on a light page |
| `citation` | Background of source numbers |
| `success`, `warning`, `destructive` | Policy status (free, restricted, prohibited), errors and service state. Not for decoration |

To change the look, edit the values. To add a theme, copy the `.dark` block under a new class name, pass that name in
`themes` on the `ThemeProvider` in `src/App.tsx`, and add it to `ThemeToggle.tsx`. Keep a contrast of at least 4.5:1
for text. The script in `public/theme.js` sets the theme before the first paint and must use the same storage key.

---

## 🗺️ Development Roadmap

### **Phase 1: MVP (Current)**
- [x] Core UI/UX with Tailwind + Shadcn
- [x] Clerk authentication integration
- [x] API service layer structure
- [x] HS codes page, 4 modes (frontend)
- [x] Policy chat interface
- [x] Document vault UI
- [x] System status dashboard
- [x] Backend API integration
- [x] Error handling and loading states

### **Phase 2: Backend Integration**
- [x] Django backend deployment
- [x] Vector database setup (pgvector)
- [x] LLM integration (Qwen2.5-7B)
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
- **Deployment**: [Deploy to Cloudflare](#deploy-to-cloudflare)

`QUICK_START.md`, `PROJECT_SUMMARY.md`, `docs/CHANGES.md` and `docs/FRONTEND_GUIDE.md` describe the first version from
February 2026. They are out of date.

---

## 📧 Support

For technical support or queries:
- Website: [nirnayo.in](https://nirnayo.in)

---

**Built with ❤️ for the Indian trade compliance community**