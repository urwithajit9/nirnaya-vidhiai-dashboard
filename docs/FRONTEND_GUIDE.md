# Frontend Development Guide

## Nirnaya Compliance Platform - Best Practices & Patterns

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [Development Setup](#development-setup)
3. [Architecture Patterns](#architecture-patterns)
4. [API Integration](#api-integration)
5. [Placeholder & Mock Data](#placeholder--mock-data)
6. [Error Handling](#error-handling)
7. [Loading States](#loading-states)
8. [Component Patterns](#component-patterns)
9. [Styling Guidelines](#styling-guidelines)
10. [TypeScript Best Practices](#typescript-best-practices)

---

## 1. Project Overview

### Tech Stack
- **React 18.3** with TypeScript
- **Vite** for build tooling
- **TanStack Query** for API state
- **React Router v6** for routing
- **Tailwind CSS** for styling
- **Shadcn/UI** for components
- **Clerk** for authentication

### Key Principles
1. **Type Safety First**: Everything is typed
2. **API-Driven**: Frontend mirrors API schemas exactly
3. **User Feedback**: Always show loading, error, and empty states
4. **Accessibility**: ARIA labels, keyboard navigation, semantic HTML
5. **Responsive**: Mobile-first design

---

## 2. Development Setup

### Initial Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run type checking
npm run type-check

# Run linter
npm run lint
```

### Environment Variables
Create `.env.local`:
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxx
```

### Folder Structure Understanding
```
src/
├── components/       # Reusable UI components
│   ├── ui/          # Shadcn components (don't edit)
│   └── ...          # Custom components
├── pages/           # Route components (one per page)
├── hooks/           # Custom React hooks
├── services/        # API service functions
├── types/           # TypeScript type definitions
├── lib/             # Utilities and helpers
└── utils/           # Helper functions
```

---

## 3. Architecture Patterns

### Service Layer Pattern

**Purpose**: Centralize API logic, make it reusable

**Example**: `src/services/hsCodeService.ts`
```typescript
import type { HSPrediction, HSPredictRequest } from "@/types/hs";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

export async function predictHSCode(
  token: string,
  request: HSPredictRequest
): Promise<{ predictions: HSPrediction[] }> {
  const response = await fetch(`${API_BASE}/api/v1/hs/predict/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Authentication required");
    }
    if (response.status === 503) {
      throw new Error("Backend services are starting. Please try again in a moment.");
    }
    throw new Error("Failed to predict HS Code");
  }

  return response.json();
}
```

### Custom Hook Pattern

**Purpose**: Encapsulate React Query logic, make it reusable

**Example**: `src/hooks/useHSCodePrediction.ts`
```typescript
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";
import { predictHSCode } from "@/services/hsCodeService";
import type { HSPredictRequest } from "@/types/hs";

export function useHSCodePrediction() {
  const { getToken } = useAuth();

  return useMutation({
    mutationFn: async (request: HSPredictRequest) => {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      return predictHSCode(token, request);
    },
    retry: 1,
    onError: (error) => {
      console.error("HS Code prediction failed:", error);
    },
  });
}
```

### Page Component Pattern

**Purpose**: Use hooks, render UI, handle user interactions

**Example**: `src/pages/HSExplorerPage.tsx`
```typescript
export default function HSExplorerPage() {
  const [description, setDescription] = useState("");
  const predictMutation = useHSCodePrediction();

  const handlePredict = () => {
    predictMutation.mutate({
      description,
      schedule_type: "import",
      country: "CN",
    });
  };

  return (
    <div className="space-y-6">
      <Textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Describe your product..."
      />

      <Button
        onClick={handlePredict}
        disabled={predictMutation.isPending || description.length < 10}
      >
        {predictMutation.isPending ? "Predicting..." : "Predict HS Code"}
      </Button>

      {/* Loading State */}
      {predictMutation.isPending && (
        <LoadingMessage message="Analyzing your product..." />
      )}

      {/* Error State */}
      {predictMutation.error && (
        <ErrorBlock message={(predictMutation.error as Error).message} />
      )}

      {/* Success State */}
      {predictMutation.data && (
        <div className="space-y-3">
          {predictMutation.data.predictions.map((pred) => (
            <PredictionCard key={pred.hs_code} prediction={pred} />
          ))}
        </div>
      )}
    </div>
  );
}
```

---

## 4. API Integration

### Pattern 1: Query (GET requests)

```typescript
// Hook
export function useAnalysisHistory() {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: ["analysis-history"],
    queryFn: async () => {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      return getAnalysisHistory(token);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Usage in component
const { data, isLoading, error, refetch } = useAnalysisHistory();
```

### Pattern 2: Mutation (POST/PUT/DELETE)

```typescript
// Hook
export function useUploadDocument() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData: FormData) => {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      return uploadDocument(token, formData);
    },
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["vault-documents"] });

      // Show success toast
      toast({
        title: "Upload Successful",
        description: "Your document is being processed",
      });
    },
  });
}

// Usage in component
const uploadMutation = useUploadDocument();

const handleUpload = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_mode", "public");

  uploadMutation.mutate(formData);
};
```

---

## 5. Placeholder & Mock Data

### When Backend is Not Ready

**Strategy**: Use mock data with the same shape as real API responses

**Example**: Mock HS Code Predictions
```typescript
const MOCK_PREDICTIONS: HSPrediction[] = [
  {
    hs_code: "8518.30.00",
    description: "Headphones and earphones, whether or not combined with microphone",
    confidence: 0.94,
    policy_status: "free",
    duties: {
      bcd: 10.0,
      igst: 18.0,
      sws: 10.0,
    },
    explainability: [
      "Matches 'earphones' keyword with 98% similarity",
      "Bluetooth connectivity indicates electronic audio equipment",
    ],
  },
  {
    hs_code: "8517.62.90",
    description: "Other reception apparatus for radio-telephony",
    confidence: 0.72,
    policy_status: "restricted",
    duties: {
      bcd: 20.0,
      igst: 18.0,
      sws: 10.0,
    },
    explainability: [
      "Wireless communication device",
    ],
  },
];

// Use in development
export function predictHSCode() {
  // Simulate network delay
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ predictions: MOCK_PREDICTIONS });
    }, 1000);
  });
}
```

### Placeholder for Empty States

```typescript
<EmptyState
  icon={FileSearch}
  title="No documents yet"
  description="Upload your first document to get started with AI-powered compliance analysis"
  buttonText="Upload Document"
  onClick={() => navigate("/vault")}
/>
```

### Placeholder for Processing States

```typescript
{document.status === "processing" && (
  <div className="flex items-center gap-2 text-warning">
    <Loader2 className="w-4 h-4 animate-spin" />
    <span className="text-sm">Processing document...</span>
    <span className="text-xs text-muted-foreground">{progress}%</span>
  </div>
)}
```

---

## 6. Error Handling

### Error Hierarchy

```
┌─────────────────────────────────────┐
│         Network Errors              │
│  (fetch failed, timeout, CORS)      │
└─────────────┬───────────────────────┘
              │
┌─────────────▼───────────────────────┐
│       HTTP Status Errors             │
│  (401, 403, 404, 429, 500, 503)     │
└─────────────┬───────────────────────┘
              │
┌─────────────▼───────────────────────┐
│      Validation Errors               │
│  (API returns error in body)         │
└─────────────────────────────────────┘
```

### Error Handling Pattern

```typescript
// In service function
export async function analyzeCompliance(token: string, data: AnalysisRequest) {
  try {
    const response = await fetch(`${API_BASE}/api/v1/compliance/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    // Handle specific status codes
    if (response.status === 401) {
      throw new Error("AUTH_REQUIRED");
    }

    if (response.status === 403) {
      throw new Error("ACCESS_DENIED");
    }

    if (response.status === 422) {
      const error = await response.json();
      throw new Error(error.detail || "Validation error");
    }

    if (response.status === 429) {
      throw new Error("RATE_LIMIT");
    }

    if (response.status === 503) {
      throw new Error("SERVICE_UNAVAILABLE");
    }

    if (!response.ok) {
      throw new Error("REQUEST_FAILED");
    }

    return response.json();
  } catch (error) {
    if (error instanceof TypeError) {
      // Network error
      throw new Error("NETWORK_ERROR");
    }
    throw error;
  }
}

// In component
const analyzeMutation = useComplianceAnalysis();

useEffect(() => {
  if (analyzeMutation.error) {
    const errorMessage = (analyzeMutation.error as Error).message;

    switch (errorMessage) {
      case "AUTH_REQUIRED":
        toast({
          variant: "destructive",
          title: "Authentication Required",
          description: "Please sign in to continue",
        });
        navigate("/sign-in");
        break;

      case "RATE_LIMIT":
        toast({
          variant: "destructive",
          title: "Rate Limit Exceeded",
          description: "You've made too many requests. Please try again in a few minutes.",
        });
        break;

      case "SERVICE_UNAVAILABLE":
        toast({
          variant: "destructive",
          title: "Service Starting",
          description: "Backend services are waking up. Please try again in 30 seconds.",
          action: (
            <Button size="sm" onClick={() => analyzeMutation.mutate(data)}>
              Retry
            </Button>
          ),
        });
        break;

      default:
        toast({
          variant: "destructive",
          title: "Error",
          description: errorMessage,
        });
    }
  }
}, [analyzeMutation.error]);
```

### User-Friendly Error Messages

```typescript
const ERROR_MESSAGES: Record<string, { title: string; description: string }> = {
  AUTH_REQUIRED: {
    title: "Sign In Required",
    description: "Please sign in to access this feature",
  },
  RATE_LIMIT: {
    title: "Too Many Requests",
    description: "You've exceeded the rate limit. Please wait a moment.",
  },
  NETWORK_ERROR: {
    title: "Connection Issue",
    description: "Unable to reach the server. Check your internet connection.",
  },
  SERVICE_UNAVAILABLE: {
    title: "Services Starting",
    description: "Backend is warming up. This usually takes 20-30 seconds.",
  },
};
```

---

## 7. Loading States

### Loading Pattern Hierarchy

```
1. Skeleton Loader     (First load, no data yet)
2. Spinner             (Quick actions, <2 seconds)
3. Progress Bar        (Long operations with progress)
4. Optimistic Update   (Instant feedback, validate later)
```

### Skeleton Loader

```typescript
{isLoading && !data && (
  <div className="space-y-3">
    {[1, 2, 3].map((i) => (
      <div key={i} className="glass-card p-4 animate-pulse">
        <div className="h-4 bg-muted rounded w-3/4 mb-2" />
        <div className="h-3 bg-muted rounded w-1/2" />
      </div>
    ))}
  </div>
)}
```

### Spinner with Message

```typescript
<LoadingMessage message="Analyzing your product description..." />

// Component definition
function LoadingMessage({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 p-4 glass-card">
      <Loader2 className="w-5 h-5 text-primary animate-spin" />
      <span className="text-sm text-muted-foreground">{message}</span>
    </div>
  );
}
```

### Progress Bar

```typescript
{uploadProgress > 0 && uploadProgress < 100 && (
  <div className="space-y-2">
    <div className="flex justify-between text-xs">
      <span className="text-muted-foreground">Uploading...</span>
      <span className="text-foreground font-medium">{uploadProgress}%</span>
    </div>
    <div className="h-2 bg-muted rounded-full overflow-hidden">
      <div
        className="h-full bg-primary transition-all duration-300"
        style={{ width: `${uploadProgress}%` }}
      />
    </div>
  </div>
)}
```

### Optimistic Update

```typescript
const deleteMutation = useMutation({
  mutationFn: deleteDocument,
  onMutate: async (docId) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey: ["documents"] });

    // Snapshot previous value
    const previousDocs = queryClient.getQueryData(["documents"]);

    // Optimistically update
    queryClient.setQueryData(["documents"], (old: Document[]) =>
      old.filter((doc) => doc.id !== docId)
    );

    return { previousDocs };
  },
  onError: (err, docId, context) => {
    // Rollback on error
    queryClient.setQueryData(["documents"], context.previousDocs);
  },
  onSettled: () => {
    // Refetch after mutation
    queryClient.invalidateQueries({ queryKey: ["documents"] });
  },
});
```

---

## 8. Component Patterns

### Compound Component Pattern

**Use when**: Component has multiple related sub-components

```typescript
// Good: Composable, flexible
<Card>
  <CardHeader>
    <CardTitle>HS Code Prediction</CardTitle>
    <CardDescription>AI-powered classification</CardDescription>
  </CardHeader>
  <CardContent>
    {/* Content */}
  </CardContent>
  <CardFooter>
    <Button>Analyze</Button>
  </CardFooter>
</Card>

// Bad: Monolithic, inflexible
<Card
  title="HS Code Prediction"
  description="AI-powered classification"
  content={<div>{/* Content */}</div>}
  footer={<Button>Analyze</Button>}
/>
```

### Render Props Pattern

**Use when**: Sharing logic across components with different UI

```typescript
interface LoadingWrapperProps {
  isLoading: boolean;
  error: Error | null;
  children: React.ReactNode;
}

function LoadingWrapper({ isLoading, error, children }: LoadingWrapperProps) {
  if (isLoading) return <Skeleton />;
  if (error) return <ErrorBlock message={error.message} />;
  return <>{children}</>;
}

// Usage
<LoadingWrapper isLoading={query.isLoading} error={query.error}>
  <DataDisplay data={query.data} />
</LoadingWrapper>
```

### Custom Hook Pattern

**Use when**: Sharing stateful logic

```typescript
function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue] as const;
}

// Usage
const [theme, setTheme] = useLocalStorage("theme", "dark");
```

---

## 9. Styling Guidelines

### Tailwind Utility Classes

**DO:**
```tsx
<div className="flex items-center gap-3 p-4 rounded-xl bg-[hsl(var(--glass))] border border-[hsl(var(--glass-border))]">
  <Icon className="w-5 h-5 text-primary" />
  <span className="text-sm font-medium text-foreground">Label</span>
</div>
```

**DON'T:**
```tsx
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
  {/* Avoid inline styles when Tailwind can do it */}
</div>
```

### Theme Colors

```typescript
// Use CSS variables defined in index.css
--background     // Main background
--foreground     // Main text
--primary        // Brand purple
--secondary      // Teal accent
--muted          // Subtle backgrounds
--destructive    // Error red
--success        // Green
--warning        // Yellow
```

### Custom Utility Classes

```css
/* in index.css */
.glass-card {
  @apply bg-[hsl(var(--glass))] backdrop-blur-xl border border-[hsl(var(--glass-border))] rounded-2xl;
}

.glass-card-hover {
  @apply glass-card hover:bg-[hsl(var(--glass-hover))] transition-all duration-300;
}
```

### Responsive Design

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns */}
</div>

<div className="text-sm md:text-base lg:text-lg">
  {/* Responsive text sizing */}
</div>
```

---

## 10. TypeScript Best Practices

### Type Everything

```typescript
// Good
interface UserPreferences {
  theme: "light" | "dark";
  notifications_enabled: boolean;
  language: string;
}

function updatePreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
  // ...
}

// Bad
function updatePreferences(prefs: any): Promise<any> {
  // ...
}
```

### Use Discriminated Unions for State

```typescript
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: Error };

// Usage
const [state, setState] = useState<RequestState<HSPrediction[]>>({ status: "idle" });

// Type-safe access
if (state.status === "success") {
  console.log(state.data); // TypeScript knows data exists
}
```

### Generic Components

```typescript
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  keyExtractor: (item: T) => string;
}

function List<T>({ items, renderItem, keyExtractor }: ListProps<T>) {
  return (
    <div>
      {items.map((item) => (
        <div key={keyExtractor(item)}>
          {renderItem(item)}
        </div>
      ))}
    </div>
  );
}

// Usage
<List
  items={predictions}
  renderItem={(pred) => <PredictionCard prediction={pred} />}
  keyExtractor={(pred) => pred.hs_code}
/>
```

### Type Guards

```typescript
function isHSPrediction(data: unknown): data is HSPrediction {
  return (
    typeof data === "object" &&
    data !== null &&
    "hs_code" in data &&
    "confidence" in data
  );
}

// Usage
if (isHSPrediction(unknownData)) {
  // TypeScript knows unknownData is HSPrediction
  console.log(unknownData.hs_code);
}
```

---

## Best Practices Checklist

### Before Committing Code

- [ ] TypeScript errors resolved
- [ ] ESLint warnings addressed
- [ ] Components have proper loading states
- [ ] Error handling implemented
- [ ] Empty states shown where applicable
- [ ] Responsive design tested
- [ ] Accessibility checked (keyboard nav, ARIA)
- [ ] Console errors cleared
- [ ] Comments added for complex logic
- [ ] Types exported where needed
- [ ] Unused imports removed

### Before Creating PR

- [ ] All features tested manually
- [ ] API integration works (or mocks in place)
- [ ] Mobile responsive
- [ ] Dark theme looks good
- [ ] README updated if needed
- [ ] Types documented
- [ ] Error scenarios tested
- [ ] Loading states verified

---

## Common Mistakes to Avoid

1. **Not showing loading states** → User thinks app is frozen
2. **Generic error messages** → User doesn't know what to do
3. **No empty states** → User sees blank screen
4. **Using `any` type** → Loses TypeScript benefits
5. **Inline styles instead of Tailwind** → Inconsistent design
6. **Not using React Query** → Duplicate API calls, no caching
7. **Hardcoded URLs** → Use environment variables
8. **No error boundaries** → App crashes on error

---

## Useful Resources

- **Tailwind Docs**: https://tailwindcss.com/docs
- **Shadcn/UI**: https://ui.shadcn.com
- **TanStack Query**: https://tanstack.com/query/latest
- **React Router**: https://reactrouter.com
- **Clerk Docs**: https://clerk.com/docs

---

**Last Updated**: February 13, 2026