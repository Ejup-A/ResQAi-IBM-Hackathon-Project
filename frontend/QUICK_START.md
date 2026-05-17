# 🚀 RESQ AI - Quick Start Guide

Get the RESQ AI Emergency Coordination Frontend up and running in 5 minutes!

## ⚡ Quick Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env file
VITE_API_BASE_URL=http://localhost:8081
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Open Browser
Navigate to: **http://localhost:5173**

## 🎯 First Login

### Test Accounts

**Admin Account:**
- Username: `admin`
- Password: `admin123`
- Access: Full system access

**Coordinator Account:**
- Username: `coordinator`
- Password: `coord123`
- Access: Incident management

**Citizen Account:**
- Username: `citizen`
- Password: `citizen123`
- Access: Report incidents

## 📱 Main Features

### 1. Dashboard (/)
- View live incident feed
- See AI-powered insights
- Monitor system status
- Quick stats overview

### 2. Incidents (/incidents)
- Create new incident reports
- Filter by category, severity, status
- Search incidents
- View detailed information

### 3. Map View (/map)
- Interactive incident map
- Color-coded severity markers
- Click markers for details
- Real-time updates

### 4. Admin Panel (/admin) - Admin Only
- Analytics dashboard
- System metrics
- Charts and graphs
- Performance monitoring

### 5. Settings (/settings)
- Update profile
- Change password
- Notification preferences
- Account security

## 🎨 UI Components

All components are in `src/components/ui/`:

```typescript
import { Button, Card, Badge, Input, Modal } from '@/components/ui';

// Button variants
<Button variant="primary">Primary</Button>
<Button variant="danger">Danger</Button>
<Button variant="success">Success</Button>
<Button variant="ghost">Ghost</Button>

// Card with glassmorphism
<Card variant="glass">
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content</CardContent>
</Card>

// Severity badges
<Badge severity="CRITICAL">Critical</Badge>
<Badge severity="HIGH">High</Badge>
<Badge severity="MEDIUM">Medium</Badge>
<Badge severity="LOW">Low</Badge>
```

## 🔌 API Integration

### Making API Calls

```typescript
import { incidentsAPI, authAPI, aiAPI } from '@/services/api';

// Get all incidents
const incidents = await incidentsAPI.getAll({ page: 0, size: 20 });

// Create incident
const newIncident = await incidentsAPI.create(data, userId);

// Update status
await incidentsAPI.updateStatus(id, 'IN_PROGRESS');

// Get AI summary
const summary = await aiAPI.generateSummary();
```

### WebSocket Connection

```typescript
import websocketService from '@/services/websocket';

// Connect
await websocketService.connect(token);

// Subscribe to incidents
const unsubscribe = websocketService.subscribeToIncidents((incident) => {
  console.log('New incident:', incident);
});

// Cleanup
unsubscribe();
```

## 🗂️ State Management

### Using Zustand Stores

```typescript
import { useAuthStore } from '@/store/authStore';
import { useIncidentStore } from '@/store/incidentStore';
import { useUIStore } from '@/store/uiStore';

// Auth store
const { user, login, logout } = useAuthStore();

// Incident store
const { incidents, fetchIncidents, createIncident } = useIncidentStore();

// UI store
const { openCreateIncidentModal, toggleSidebar } = useUIStore();
```

## 🎯 Common Tasks

### Create New Page

1. Create component in `src/pages/`:
```typescript
// src/pages/MyPage.tsx
import { MainLayout } from '@/components/layout/MainLayout';

export const MyPage = () => {
  return (
    <MainLayout>
      <h1>My Page</h1>
    </MainLayout>
  );
};
```

2. Add route in `App.tsx`:
```typescript
<Route path="/my-page" element={
  <ProtectedRoute>
    <MyPage />
  </ProtectedRoute>
} />
```

### Add New Component

```typescript
// src/components/ui/MyComponent.tsx
export const MyComponent = ({ children }) => {
  return (
    <div className="bg-gray-800 rounded-lg p-4">
      {children}
    </div>
  );
};
```

### Create New Store

```typescript
// src/store/myStore.ts
import { create } from 'zustand';

interface MyState {
  data: any[];
  fetchData: () => Promise<void>;
}

export const useMyStore = create<MyState>((set) => ({
  data: [],
  fetchData: async () => {
    const response = await api.getData();
    set({ data: response });
  },
}));
```

## 🐛 Troubleshooting

### Backend Connection Issues
```bash
# Check backend is running
curl http://localhost:8081/api/auth/me

# Check CORS settings in backend
# Ensure frontend URL is allowed
```

### WebSocket Not Connecting
```bash
# Verify WebSocket endpoint
# Check browser console for errors
# Ensure JWT token is valid
```

### Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

## 📚 Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run preview         # Preview production build

# Code Quality
npm run lint            # Run ESLint
npm run type-check      # TypeScript check

# Testing
npm test                # Run tests
npm run test:coverage   # Test with coverage
```

## 🎓 Learning Resources

### Key Files to Understand

1. **`src/App.tsx`** - Routing and app structure
2. **`src/services/api.ts`** - API integration
3. **`src/store/authStore.ts`** - Authentication logic
4. **`src/components/layout/MainLayout.tsx`** - Layout structure
5. **`src/pages/Dashboard.tsx`** - Main dashboard example

### Tailwind CSS Classes

```css
/* Spacing */
p-4, m-4, gap-4

/* Colors */
bg-gray-900, text-white, border-gray-700

/* Layout */
flex, grid, grid-cols-3

/* Responsive */
md:grid-cols-2, lg:grid-cols-4

/* Effects */
hover:bg-gray-800, transition-all
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod
```

### Docker Deployment

```bash
docker build -t resqai-frontend .
docker run -p 80:80 resqai-frontend
```

## 💡 Pro Tips

1. **Use React DevTools** - Install browser extension for debugging
2. **Check Network Tab** - Monitor API calls and responses
3. **Use Console Logs** - Debug WebSocket connections
4. **Hot Reload** - Changes auto-refresh in dev mode
5. **TypeScript Errors** - Fix type errors before building

## 🆘 Need Help?

- Check `FRONTEND_README.md` for detailed documentation
- Review `src/types/index.ts` for type definitions
- Examine existing pages for patterns
- Check browser console for errors

---

**Happy Coding! 🎉**