# Mission Control Dashboard

A comprehensive personal command center for managing activities, tasks, and financial tracking with real-time analytics and historical data visualization.

## 🚀 Features

### Core Functionality
- **Activity Feed**: Track daily activities and file interactions with search and filtering
- **Calendar View**: Weekly task overview with intuitive scheduling and status management
- **Search Interface**: Powerful document search across memory files, emails, and notes
- **Net Worth Tracking**: Financial account management with automated daily snapshots and growth analytics

### Phase D Production Features
- **Polished UI/UX**: Smooth loading skeletons, animations, and responsive design
- **Comprehensive Error Handling**: Retry logic, timeout handling, and graceful degradation
- **Form Validation**: Real-time validation with detailed error messages
- **Accessibility**: ARIA labels, keyboard navigation, and semantic HTML
- **Performance Optimization**: Debounced search, lazy loading, and optimized rendering
- **Mobile Responsive**: Optimized for mobile (375px), tablet (768px), and desktop (1920px)

## 🛠 Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS with custom components
- **Backend**: Convex (real-time database and serverless functions)
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form with Zod validation
- **UI Components**: Custom component library with shadcn/ui base
- **Icons**: Lucide React
- **Date Handling**: date-fns

## 📦 Installation

### Prerequisites
- Node.js 20+ 
- npm or yarn
- Convex CLI (`npm install -g convex`)

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mission-control-dev
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Convex**
   ```bash
   npx convex dev
   ```
   Follow the prompts to set up your Convex project and get your deployment URL.

4. **Environment Variables**
   Create a `.env.local` file:
   ```env
   CONVEX_DEPLOYMENT=dev:your-deployment-name
   NEXT_PUBLIC_CONVEX_URL=https://your-deployment-name.convex.cloud
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open the application**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗 Project Structure

```
mission-control-dev/
├── app/                          # Next.js app directory
│   ├── api/                     # API routes
│   │   ├── activities/          # Activity management endpoints
│   │   ├── accounts/            # Account management endpoints
│   │   ├── networth/           # Net worth tracking endpoints
│   │   ├── search/             # Document search endpoints
│   │   └── tasks/              # Task management endpoints
│   ├── components/             # React components
│   │   ├── ActivityFeed.tsx    # Activity list with search/filter
│   │   ├── AddAccountForm.tsx  # Account creation form
│   │   ├── CalendarView.tsx    # Weekly task calendar
│   │   ├── NetWorthChart.tsx   # Financial trend visualization
│   │   ├── NetWorthTracker.tsx # Net worth dashboard
│   │   └── SearchBar.tsx       # Document search interface
│   ├── dashboard/              # Dashboard pages
│   ├── globals.css             # Global styles
│   └── layout.tsx              # Root layout with navigation
├── components/ui/              # Reusable UI components
│   ├── ErrorBoundary.tsx      # Error boundary wrapper
│   ├── LoadingSkeleton.tsx    # Loading state components
│   └── ToastProvider.tsx      # Toast notification system
├── convex/                    # Backend functions and schema
│   ├── _generated/            # Auto-generated Convex files
│   ├── activities.ts          # Activity CRUD operations
│   ├── accounts.ts            # Account management
│   ├── cron.ts               # Scheduled tasks
│   ├── documents.ts          # Document search functions
│   ├── netWorthSnapshots.ts  # Financial snapshot functions
│   ├── schema.ts             # Database schema
│   └── tasks.ts              # Task management
├── lib/                      # Utility libraries
│   ├── utils.ts             # General utilities
│   └── validations.ts       # Form validation schemas
└── public/                  # Static assets
```

## 🔧 Configuration

### Database Schema

The application uses Convex with the following main tables:

- **activities**: User actions and file interactions
- **tasks**: Task management with due dates and priorities
- **documents**: Searchable document index
- **accounts**: Financial account information
- **netWorthSnapshots**: Historical net worth data points

### Environment Variables

Required environment variables:

```env
# Convex Configuration
CONVEX_DEPLOYMENT=dev:your-deployment-name
NEXT_PUBLIC_CONVEX_URL=https://your-deployment-name.convex.cloud

# Optional: Development Settings
NODE_ENV=development
```

### Daily Automation

The application includes automated daily snapshots via Convex cron jobs:

- **Schedule**: Every day at 23:59 UTC
- **Function**: `internal.netWorthSnapshots.createDailySnapshot`
- **Purpose**: Capture daily net worth for trend analysis

## 📱 Responsive Design

### Breakpoints
- **Mobile**: 375px - 767px (touch-optimized)
- **Tablet**: 768px - 1023px (hybrid interface)
- **Desktop**: 1024px+ (full feature set)

### Mobile Optimizations
- Touch-friendly button sizes (minimum 44px)
- Collapsible navigation
- Optimized form layouts
- Gesture-friendly interactions
- Reduced data loading on mobile networks

## ♿ Accessibility Features

- **ARIA Labels**: Comprehensive labeling for screen readers
- **Keyboard Navigation**: Full keyboard support with focus indicators
- **Semantic HTML**: Proper heading hierarchy and landmarks
- **Color Contrast**: WCAG AA compliant color ratios
- **Screen Reader**: Optimized for assistive technologies
- **Focus Management**: Logical tab order and focus trapping

## 🎨 UI/UX Features

### Loading States
- Skeleton loaders for all components
- Progressive loading with smooth transitions
- Loading indicators for async operations

### Error Handling
- Error boundaries for component protection
- Retry logic with exponential backoff
- User-friendly error messages
- Network timeout handling

### Form Experience
- Real-time validation feedback
- Inline error messages
- Auto-save capabilities
- Success confirmations

## 📊 Analytics & Tracking

### Net Worth Tracking
- Automatic daily snapshots
- Historical trend analysis
- Account type breakdown
- Growth metrics and projections

### Activity Monitoring
- File access tracking
- Search query logging
- Task completion rates
- System usage analytics

## 🧪 Testing

### Test Data Script
Use the provided test script to populate sample data:

```bash
# Start the development server first
npm run dev

# In another terminal, run the test data script
node test-data.js
```

This creates:
- Sample activities with various types
- Test tasks with different priorities and due dates
- Mock financial accounts
- Search index for documents

### Manual Testing Checklist

#### Activities
- [ ] Create new activities
- [ ] Search activities by keyword
- [ ] Filter activities by tags
- [ ] Pagination and infinite scroll

#### Calendar
- [ ] View tasks by week
- [ ] Navigate between weeks
- [ ] Task status visualization
- [ ] Mobile calendar view

#### Search
- [ ] Search documents with debouncing
- [ ] Filter by file type
- [ ] View search results with snippets
- [ ] Handle empty states

#### Net Worth
- [ ] Add financial accounts
- [ ] View net worth breakdown
- [ ] Historical chart visualization
- [ ] Daily snapshot creation

## 🚀 Production Deployment

### Build Process

1. **Install production dependencies**
   ```bash
   npm ci --production
   ```

2. **Build the application**
   ```bash
   npm run build
   ```

3. **Test production build locally**
   ```bash
   npm start
   ```

### Deployment Options

#### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy with automatic builds on push

#### Manual Deployment
1. Build the application: `npm run build`
2. Upload the `.next` folder and dependencies to your server
3. Configure environment variables
4. Run with `npm start`

### Environment Variables for Production

```env
CONVEX_DEPLOYMENT=prod:your-production-deployment
NEXT_PUBLIC_CONVEX_URL=https://your-production-deployment.convex.cloud
NODE_ENV=production
```

## 🔐 Security Considerations

- **Data Privacy**: All data stored in secure Convex database
- **Input Validation**: Server-side validation for all inputs
- **Error Handling**: No sensitive data leaked in error messages
- **Rate Limiting**: Built-in Convex rate limiting
- **HTTPS Only**: Secure data transmission

## 📈 Performance Optimization

### Frontend
- **Code Splitting**: Lazy loading of components
- **Bundle Optimization**: Tree shaking and minification
- **Image Optimization**: Next.js automatic image optimization
- **Caching**: Strategic use of browser and CDN caching

### Backend
- **Database Indexing**: Optimized Convex queries
- **Caching**: Intelligent data caching strategies
- **Pagination**: Efficient data loading patterns

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make changes and test thoroughly
4. Commit with descriptive messages
5. Push to your fork and create a pull request

### Code Style
- TypeScript for type safety
- ESLint for code quality
- Prettier for code formatting
- Conventional commits for git messages

## 📝 API Documentation

### Activities API
- `GET /api/activities` - List activities with filtering
- `POST /api/activities` - Create new activity

### Tasks API
- `GET /api/tasks` - List tasks with status filtering
- `POST /api/tasks` - Create new task

### Accounts API
- `GET /api/accounts` - List financial accounts
- `POST /api/accounts` - Create new account

### Net Worth API
- `GET /api/networth` - Current net worth and breakdown
- `GET /api/networth?action=history` - Historical snapshots
- `POST /api/networth` - Manual snapshot creation

### Search API
- `GET /api/search?q=query` - Search documents

## 🔄 Version History

### Phase D (Current) - Production Ready
- Complete UI/UX polish with loading states and animations
- Comprehensive error handling and retry logic
- Full responsive design for all screen sizes
- Enhanced accessibility features
- Performance optimizations and caching
- Production deployment preparation

### Phase C - Backend Integration
- Real-time Convex database integration
- Net worth tracking system with automated snapshots
- Complete API implementation
- Form validation and error handling

### Phase B - Frontend Components
- Core UI components and layouts
- Mock data integration
- Basic responsive design
- Component architecture

### Phase A - Foundation
- Project setup and architecture
- Basic API structure
- Development environment configuration

## 📄 License

This project is private and proprietary. All rights reserved.

## 🆘 Support

For issues and questions:
1. Check the troubleshooting section below
2. Review the GitHub issues
3. Contact the development team

## 🛠 Troubleshooting

### Common Issues

**Convex Connection Issues**
- Verify environment variables are set correctly
- Check Convex deployment status: `npx convex dev`
- Ensure network connectivity

**Build Errors**
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npx tsc --noEmit`

**Performance Issues**
- Check browser developer tools for network issues
- Verify Convex function performance in dashboard
- Monitor bundle size with `npm run analyze`

---

Built with ❤️ for personal productivity and financial awareness.# Redeploy trigger
