# 🚨 RESQ AI - Emergency Coordination Frontend

A production-ready, enterprise-grade emergency coordination dashboard built with React, TypeScript, and modern web technologies.

## 🎯 Overview

RESQ AI is a real-time emergency disaster coordination system designed for governments and NGOs to manage crisis situations including earthquakes, floods, fires, and war zones. This frontend provides a mission-critical control center interface.

## ✨ Features

### 🎨 UI Components
- **Reusable Component Library**: Button, Card, Modal, Input, Badge, Loader, EmptyState
- **Dark Professional Theme**: Glassmorphism design with Tailwind CSS
- **Responsive Design**: Mobile-first approach, works on all devices
- **Accessibility**: WCAG compliant components

### 📊 Dashboard
- **Mission Control Center**: Real-time incident feed with live updates
- **AI Insights Panel**: Risk assessment and recommended actions
- **Quick Stats**: Active incidents, critical alerts, response times
- **Status Bar**: System health and WebSocket connection status

### 🚨 Incident Management
- **Full CRUD Operations**: Create, read, update, delete incidents
- **Advanced Filtering**: By category, severity, status, and search
- **Detailed View**: Complete incident information with timeline
- **Status Updates**: Real-time status and severity changes
- **Role-based Actions**: Admin/Coordinator can edit and delete

### 🗺️ Interactive Map
- **Leaflet Integration**: High-performance map rendering
- **Custom Markers**: Color-coded by severity level
- **Incident Clustering**: Efficient display of dense incident zones
- **Interactive Popups**: Quick incident details and navigation
- **Legend**: Visual severity level reference

### 📈 Admin Dashboard
- **Analytics Charts**: Bar charts, pie charts, line graphs using Recharts
- **System Metrics**: Resource utilization, response times
- **Category Distribution**: Visual breakdown of incident types
- **Severity Analysis**: Real-time severity distribution
- **Top Emergency Types**: Most common incident categories

### 🔐 Authentication
- **JWT-based Auth**: Secure token-based authentication
- **Role-based Access**: CITIZEN, RESPONDER, COORDINATOR, ADMIN
- **Protected Routes**: Automatic redirection for unauthorized access
- **Persistent Sessions**: LocalStorage-based session management

### ⚡ Real-time Features
- **WebSocket Integration**: Live incident updates via STOMP
- **Auto-refresh**: Automatic data synchronization
- **Toast Notifications**: Real-time alerts for critical events
- **Connection Status**: Visual WebSocket connection indicator

## 🛠️ Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **React Router** - Navigation
- **Axios** - HTTP client
- **WebSockets (STOMP)** - Real-time updates
- **Leaflet** - Interactive maps
- **Recharts** - Data visualization
- **Framer Motion** - Animations
- **React Hot Toast** - Notifications
- **date-fns** - Date formatting

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/              # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Loader.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   └── index.ts
│   │   ├── layout/          # Layout components
│   │   │   ├── MainLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── StatusBar.tsx
│   │   └── ProtectedRoute.tsx
│   ├── pages/               # Page components
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Incidents.tsx
│   │   ├── IncidentDetails.tsx
│   │   ├── MapView.tsx
│   │   ├── AdminPanel.tsx
│   │   ├── Settings.tsx
│   │   └── NotFound.tsx
│   ├── services/            # API and WebSocket services
│   │   ├── api.ts
│   │   └── websocket.ts
│   ├── store/               # Zustand stores
│   │   ├── authStore.ts
│   │   ├── incidentStore.ts
│   │   └── uiStore.ts
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── utils/               # Utility functions
│   │   ├── constants.ts
│   │   └── helpers.ts
│   ├── App.tsx              # Root component
│   └── main.tsx             # Entry point
├── public/
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8081`

### Installation

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8081
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open browser:**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## 🎨 Design System

### Color Palette

- **Primary**: Red (#ef4444) to Orange (#f97316) gradient
- **Background**: Gray-900 (#111827)
- **Surface**: Gray-800 (#1f2937)
- **Border**: Gray-700 (#374151)
- **Text**: White (#ffffff) / Gray-300 (#d1d5db)

### Severity Colors

- **LOW**: Green (#10b981)
- **MEDIUM**: Yellow (#eab308)
- **HIGH**: Orange (#f97316)
- **CRITICAL**: Red (#ef4444)

### Typography

- **Headings**: Bold, White
- **Body**: Regular, Gray-300
- **Labels**: Medium, Gray-400

## 🔌 API Integration

### Base URL
```typescript
const API_BASE_URL = 'http://localhost:8081/api';
```

### Authentication
All requests include JWT token:
```typescript
Authorization: Bearer <token>
```

### Key Endpoints

- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `GET /auth/me` - Get current user
- `GET /incidents` - List incidents
- `POST /incidents` - Create incident
- `GET /incidents/{id}` - Get incident details
- `PATCH /incidents/{id}/status` - Update status
- `GET /ai/summarize` - Get AI summary

### WebSocket

```typescript
const WS_ENDPOINT = 'http://localhost:8081/ws';

// Topics
/topic/incidents      // Incident updates
/topic/reports        // Report updates
/topic/alerts         // Emergency alerts
```

## 🎯 User Roles

### CITIZEN
- View incidents
- Create incident reports
- View map
- Update profile

### RESPONDER
- All CITIZEN permissions
- Update incident status
- Assign to incidents

### COORDINATOR
- All RESPONDER permissions
- Manage incidents
- View analytics

### ADMIN
- All permissions
- Access admin dashboard
- User management
- System configuration

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run linter
npm run lint
```

## 📦 Build & Deploy

### Production Build

```bash
npm run build
```

Output: `dist/` directory

### Docker Deployment

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🔒 Security

- JWT token stored in localStorage
- Automatic token refresh
- Protected routes with role checking
- XSS protection via React
- CSRF protection
- Input sanitization

## 🌐 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🎓 Key Features Explained

### Real-time Updates
WebSocket connection provides instant updates for:
- New incidents
- Status changes
- Critical alerts
- System notifications

### State Management
Zustand stores manage:
- Authentication state
- Incident data
- UI state (modals, sidebar)
- Real-time subscriptions

### Performance Optimizations
- Code splitting
- Lazy loading
- Memoization
- Virtual scrolling for large lists
- Optimized re-renders

## 🤝 Contributing

1. Follow TypeScript best practices
2. Use functional components with hooks
3. Maintain consistent styling with Tailwind
4. Write meaningful commit messages
5. Test thoroughly before submitting

## 📄 License

This project is part of RESQ AI emergency coordination system.

## 🆘 Support

For issues or questions:
- Check existing documentation
- Review API examples
- Contact development team

---

**Built with ❤️ for emergency response teams worldwide**