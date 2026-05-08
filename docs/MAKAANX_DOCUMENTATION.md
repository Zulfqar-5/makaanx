# MakaanX - AI Powered Rental Ecosystem
## Complete Project Documentation

---

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [User Roles & Dashboards](#user-roles--dashboards)
6. [Pages & Routes](#pages--routes)
7. [Core Components](#core-components)
8. [AI Features](#ai-features)
9. [Pricing Model](#pricing-model)
10. [Internationalization (i18n)](#internationalization)
11. [Development Guide](#development-guide)

---

## 📌 Project Overview

**MakaanX** is Pakistan's most trusted AI-powered rental platform that revolutionizes the property rental ecosystem. It connects property seekers, landlords, and roommate hunters while leveraging artificial intelligence for trust scoring, rent prediction, and intelligent matching.

### Purpose
- **For Tenants**: Find verified properties with AI-powered trust scoring and smart rent predictions
- **For Landlords**: Manage properties efficiently with AI insights, payment tracking, and tenant risk assessment
- **For Admins**: Monitor platform health, verify properties, and manage users

### Target Markets
- **Primary**: Lahore, Karachi, Islamabad, Rawalpindi
- **Expansion**: Other Pakistani cities

---

## 🎯 Key Features

### 1. **AI Trust Score**
- Analyzes listing authenticity through machine learning
- Evaluates owner history and verification status
- Provides confidence ratings for each rental property

### 2. **Smart Rent Prediction**
- AI-powered rent estimates based on:
  - Location & proximity to landmarks
  - Property amenities & condition
  - Current market trends
  - Historical rental data

### 3. **Verified Listings**
- Rigorous verification process:
  - CNIC (Computerized National Identity Card) checks
  - Physical property inspections
  - Owner identity verification
  - Document authentication

### 4. **Digital Agreements**
- Legally binding e-signature agreements
- Secure contract storage
- Automated agreement generation
- Digital compliance & audit trail

### 5. **Secure Payments**
- Multiple payment gateway integration
- Escrow-like payment protection
- Rent collection automation
- Payment history & receipts

### 6. **AI Roommate Matching**
- Compatibility algorithm based on:
  - Lifestyle preferences
  - Budget compatibility
  - Work schedules
  - Shared interests

### 7. **Smart Notifications**
- Real-time alerts for:
  - Payment reminders
  - Property updates
  - Maintenance requests
  - New matching recommendations

### 8. **Property Analytics**
- Performance metrics for landlords
- Occupancy tracking
- Revenue insights
- Market trend analysis

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16.2.0 (React 19.2.4) |
| **Language** | TypeScript 5.7.3 |
| **Styling** | Tailwind CSS 4.2.0 + PostCSS |
| **UI Components** | Radix UI (30+ components) |
| **Forms** | React Hook Form 7.54.1 + Zod validation |
| **Animations** | Framer Motion 12.38.0 |
| **Charts** | Recharts 2.15.0 |
| **Icons** | Lucide React 0.564.0 |
| **State Management** | React Context API + Custom Hooks |
| **Internationalization** | Custom i18n system (English/Urdu) |
| **Theming** | Next Themes 0.4.6 (Light/Dark/Custom) |
| **Analytics** | Vercel Analytics 1.6.1 |
| **Date Handling** | date-fns 4.1.0 |
| **Notifications** | Sonner 1.7.1 (Toast notifications) |
| **File Upload** | React Dropzone 15.0.0 |
| **Utilities** | clsx, Tailwind Merge |

---

## 📁 Project Structure

```
makaanx/
├── app/                              # Next.js App Router Routes
│   ├── layout.tsx                   # Root layout with metadata
│   ├── page.tsx                     # Home page (marketing landing)
│   ├── globals.css                  # Global Tailwind styles
│   │
│   ├── auth/                        # Authentication Routes
│   │   ├── login/                   # User login page
│   │   └── signup/                  # User registration page
│   │
│   ├── dashboard/                   # Tenant Dashboard
│   │   ├── layout.tsx               # Dashboard layout with sidebar
│   │   ├── page.tsx                 # Dashboard home
│   │   ├── properties/              # Saved properties view
│   │   ├── messages/                # Tenant messaging
│   │   ├── payments/                # Payment history
│   │   ├── roommates/               # Roommate matching interface
│   │   └── settings/                # Tenant preferences
│   │
│   ├── landlord/                    # Landlord Dashboard
│   │   ├── layout.tsx               # Landlord layout with sidebar
│   │   ├── page.tsx                 # Landlord home with KPIs
│   │   ├── properties/              # Property management
│   │   ├── tenants/                 # Tenant management
│   │   ├── payments/                # Payment tracking & analytics
│   │   ├── messages/                # Landlord messaging
│   │   ├── analytics/               # Property performance insights
│   │   ├── settings/                # Landlord account settings
│   │
│   ├── admin/                       # Admin Panel
│   │   ├── layout.tsx               # Admin layout
│   │   ├── page.tsx                 # Admin dashboard
│   │   ├── users/                   # User management
│   │   ├── properties/              # Property verification
│   │   ├── verifications/           # KYC/DocVerification
│   │   ├── payments/                # Platform payment analytics
│   │   ├── reports/                 # System reports
│   │   ├── analytics/               # Platform analytics
│   │   ├── logs/                    # Activity logs
│   │   ├── messages/                # Support messages
│   │
│   ├── properties/                  # Property Listing & Discovery
│   │   ├── page.tsx                 # Property search & filter
│   │   └── [id]/                    # Individual property detail page
│   │
│   ├── contact/                     # Contact Us page
│   ├── pricing/                     # Pricing & subscription plans
│   ├── help/                        # Help & FAQ
│   ├── privacy/                     # Privacy Policy
│   └── terms/                       # Terms & Conditions
│
├── components/                      # Reusable React Components
│   ├── providers.tsx                # Context providers wrapper
│   ├── theme-provider.tsx           # Theme system setup
│   ├── ai-chatbot.tsx               # Global AI chatbot
│   │
│   ├── marketing/                   # Landing page components
│   │   ├── navbar.tsx               # Navigation bar (RTL-aware)
│   │   ├── hero.tsx                 # Hero slider section
│   │   ├── features.tsx             # Features showcase grid
│   │   ├── featured-properties.tsx  # Property carousel
│   │   ├── how-it-works.tsx         # Step-by-step process timeline
│   │   ├── testimonials.tsx         # User testimonials section
│   │   └── footer.tsx               # Site footer
│   │
│   ├── landlord/                    # Landlord-specific components
│   │   ├── ai-assistant.tsx         # Property AI assistant chatbot
│   │   ├── ai-insights-section.tsx  # AI-generated insights widget
│   │   ├── smart-notifications.tsx  # Smart alert system
│   │   ├── locked-feature-card.tsx  # Premium feature lock UI
│   │   └── upgrade-modal.tsx        # Pro subscription prompt
│   │
│   └── ui/                          # Base UI Component Library (50+)
│       ├── accordion.tsx            # Collapsible accordion
│       ├── alert.tsx                # Alert messages
│       ├── badge.tsx                # Status badges
│       ├── button.tsx               # Button variants
│       ├── card.tsx                 # Card container
│       ├── checkbox.tsx             # Checkbox input
│       ├── dialog.tsx               # Modal dialog
│       ├── form.tsx                 # Form wrapper
│       ├── input.tsx                # Text input
│       ├── label.tsx                # Form labels
│       ├── select.tsx               # Dropdown select
│       ├── table.tsx                # Data tables
│       ├── tabs.tsx                 # Tab navigation
│       ├── textarea.tsx             # Multi-line input
│       ├── toggle.tsx               # Toggle switch
│       ├── toast.tsx                # Toast notifications
│       ├── tooltip.tsx              # Hover tooltips
│       ├── sheet.tsx                # Slide-out panel
│       ├── skeleton.tsx             # Loading placeholders
│       ├── slider.tsx               # Range slider
│       ├── scroll-area.tsx          # Scrollable area
│       ├── calendar.tsx             # Date picker
│       ├── carousel.tsx             # Image carousel
│       ├── chart.tsx                # Chart wrapper
│       ├── breadcrumb.tsx           # Navigation breadcrumb
│       ├── dropdown-menu.tsx        # Dropdown menu
│       ├── navigation-menu.tsx      # Main navigation
│       ├── progress.tsx             # Progress bar
│       ├── radio-group.tsx          # Radio button group
│       ├── resizable.tsx            # Resizable panels
│       ├── separator.tsx            # Visual divider
│       ├── sidebar.tsx              # Dashboard sidebar
│       ├── switch.tsx               # Toggle switch
│       ├── popover.tsx              # Popover menu
│       ├── command.tsx              # Command palette
│       ├── context-menu.tsx         # Right-click menu
│       ├── hover-card.tsx           # Hover preview
│       ├── input-group.tsx          # Input group wrapper
│       ├── input-otp.tsx            # OTP input
│       ├── pagination.tsx           # Pagination controls
│       ├── sonner.tsx               # Sonner setup
│       ├── spinner.tsx              # Loading spinner
│       ├── toggle-group.tsx         # Toggle button group
│       ├── menubar.tsx              # Menu bar
│       ├── avatar.tsx               # User avatar
│       ├── aspect-ratio.tsx         # Aspect ratio container
│       ├── empty.tsx                # Empty state placeholder
│       ├── kbd.tsx                  # Keyboard shortcut display
│       ├── button-group.tsx         # Button group
│       └── use-mobile.tsx           # Mobile detection hook
│
├── lib/                             # Utilities & Helpers
│   ├── utils.ts                     # Common utilities (cn, etc.)
│   ├── profile-context.tsx          # User profile context
│   ├── i18n/
│   │   ├── context.tsx              # i18n context provider
│   │   └── translations.ts          # EN/Urdu translations
│   ├── store/
│   │   └── properties.ts            # Property state management
│   └── theme/
│       └── context.tsx              # Theme context (Light/Dark)
│
├── hooks/                           # Custom React Hooks
│   ├── use-mobile.ts                # Mobile viewport detection
│   └── use-toast.ts                 # Toast notification hook
│
├── public/                          # Static assets
│   ├── hero-villa.jpg               # Hero section images
│   ├── hero-apartment.jpg
│   └── hero-room.jpg
│
├── styles/                          # Global styles
│   └── globals.css                  # Tailwind entry point
│
├── docs/                            # Project documentation
│   └── LANDLORD_PANEL.md            # Landlord features guide
│
├── Configuration Files
│   ├── package.json                 # Dependencies & scripts
│   ├── tsconfig.json                # TypeScript configuration
│   ├── next.config.mjs              # Next.js configuration
│   ├── tailwind.config.js           # Tailwind CSS config
│   ├── postcss.config.mjs           # PostCSS configuration
│   ├── components.json              # Shadcn/ui configuration
│   └── pnpm-lock.yaml               # Dependency lock file
│
└── Root Files
    ├── next-env.d.ts                # Next.js type definitions
    └── MAKAANX_DOCUMENTATION.md     # This file
```

---

## 👥 User Roles & Dashboards

### 1. **Anonymous Visitor**
- **Access**: Public pages only
- **Actions**: 
  - Browse property listings
  - View pricing plans
  - Read FAQ and help articles
  - Create account

### 2. **Tenant (Renter)**
- **Dashboard**: `/dashboard`
- **Features**:
  - Search and filter properties
  - Save favorite listings
  - View AI trust scores and rent predictions
  - Contact landlords
  - Schedule property viewings
  - Message landlords
  - Track payments
  - View payment history
  - Find compatible roommates
  - Manage profile and preferences
- **Subscription Tiers**:
  - **Starter (Free)**: Limited save, no messaging
  - **Premium (PKR 499/month)**: Full features including AI predictions

### 3. **Landlord (Property Owner)**
- **Dashboard**: `/landlord`
- **Features**:
  - List and manage properties
  - View tenant profiles and applications
  - Track rental payments
  - Receive AI insights on property performance
  - Manage maintenance requests
  - Monitor occupancy rates
  - AI-powered rent optimization suggestions
  - Tenant risk assessment
  - Message tenants
  - Generate rental reports
  - Access analytics dashboard
- **Subscription Tiers**:
  - **Professional (PKR 1,999/month)**: Core features
  - **Premium+**: Advanced analytics & AI features

### 4. **Platform Admin**
- **Dashboard**: `/admin`
- **Features**:
  - User management (tenants, landlords, admins)
  - Property verification and approval
  - KYC/Document verification workflows
  - Payment analytics and reconciliation
  - System-wide reports and logs
  - User verification status management
  - Dispute resolution
  - Platform health monitoring
  - Revenue tracking

---

## 📄 Pages & Routes

### Public Pages
| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | `app/page.tsx` | Marketing homepage with hero, features, testimonials |
| `/properties` | `app/properties/page.tsx` | Property search, filtering, and discovery |
| `/properties/[id]` | `app/properties/[id]/` | Individual property detail page |
| `/pricing` | `app/pricing/page.tsx` | Subscription plans and pricing |
| `/contact` | `app/contact/page.tsx` | Contact form with office locations |
| `/help` | `app/help/page.tsx` | FAQ and help documentation |
| `/privacy` | `app/privacy/page.tsx` | Privacy policy |
| `/terms` | `app/terms/page.tsx` | Terms of service |

### Authentication Pages
| Route | Purpose |
|-------|---------|
| `/auth/login` | User login (tenants & landlords) |
| `/auth/signup` | New account registration |

### Tenant Pages
| Route | Purpose |
|-------|---------|
| `/dashboard` | Tenant dashboard home |
| `/dashboard/properties` | Saved favorite properties |
| `/dashboard/messages` | Conversation with landlords |
| `/dashboard/payments` | Payment history and receipts |
| `/dashboard/roommates` | Roommate matching interface |
| `/dashboard/settings` | Profile, preferences, notifications |

### Landlord Pages
| Route | Purpose |
|-------|---------|
| `/landlord` | Landlord dashboard overview (KPIs) |
| `/landlord/properties` | Property management (CRUD) |
| `/landlord/tenants` | Tenant directory and profiles |
| `/landlord/payments` | Payment tracking and analytics |
| `/landlord/messages` | Tenant communications |
| `/landlord/analytics` | Property performance analytics |
| `/landlord/settings` | Account settings and preferences |

### Admin Pages
| Route | Purpose |
|-------|---------|
| `/admin` | Admin dashboard with KPIs |
| `/admin/users` | User management interface |
| `/admin/properties` | Property verification queue |
| `/admin/verifications` | Document & KYC verification |
| `/admin/payments` | Platform payment analytics |
| `/admin/reports` | Business intelligence reports |
| `/admin/analytics` | Platform-wide analytics |
| `/admin/logs` | Activity and error logs |
| `/admin/messages` | Support message queue |

---

## 🧩 Core Components

### Marketing Components
**Location**: `components/marketing/`

#### Navbar
- **Features**: RTL-aware, auto-hide on scroll, theme switcher, language toggle
- **Elements**: Logo, nav links, auth buttons, theme/language dropdowns
- **Responsive**: Mobile menu sidebar

#### Hero Section
- **Features**: Image carousel with auto-rotate, manual controls
- **Content**: 3-slide rotation (villa, apartment, room)
- **CTA**: "Start Searching" & "List Property" buttons

#### Features Section
- **Display**: 3-column grid (responsive)
- **Cards**: Icon, title, description with hover animations
- **Features Displayed**: 6 core features with icons from Lucide

#### Featured Properties
- **Layout**: Horizontal carousel
- **Cards**: Image, title, location, price, bed/bath/sqft, rating
- **Interactivity**: Favorite toggle, share button

#### How It Works
- **Format**: Vertical timeline with animated progress line
- **Steps**: 4-step process (Sign Up → Search → Schedule → Sign Deal)
- **Design**: Alternating left-right cards, icon badges

#### Testimonials
- **Layout**: Carousel or grid
- **Content**: User avatar, name, role, quote, rating
- **Features**: Pagination or auto-scroll

#### Footer
- **Sections**: Links, contact info, social links, legal
- **Content**: Company details, sitemap, copyright

### Landlord-Specific Components
**Location**: `components/landlord/`

#### AI Assistant
- **Type**: Chatbot widget (bottom-right)
- **Status**: Free for basic, Pro features locked
- **Capabilities**:
  - Answer property performance questions
  - Flag overdue payments
  - Suggest rent optimizations
  - Risk assessment for tenants
  - Maintenance alerts
- **Interaction**: Click to expand, chat interface, markdown responses

#### Smart Notifications
- **Alerts**: Payment reminders, maintenance requests, lease expiring alerts
- **Styling**: Color-coded by priority (critical, high, medium, low)

#### AI Insights Section
- **Display**: Key metrics cards
- **Metrics**: Current revenue, occupancy, pending payments, risk alerts
- **Refresh**: AI-powered periodic analysis

#### Upgrade Modal
- **Trigger**: User tries to access Pro features
- **Content**: Feature comparison, pricing, CTA buttons

### UI Component Library
**Location**: `components/ui/`

A comprehensive set of 50+ accessible, customizable UI components built with Radix UI and Tailwind CSS. Each component includes:
- Multiple variants (size, color, state)
- Keyboard navigation support
- ARIA accessibility attributes
- Dark mode support
- TypeScript types

---

## 🤖 AI Features

### 1. **Trust Score Algorithm**
```
Factors:
- Listing authenticity checks (90% weight)
- Landlord verification history (70% weight)
- Property physical inspection status (85% weight)
- CNIC validation results (95% weight)
- User reviews and ratings (60% weight)
Result: 0-100 score with confidence percentage
```

### 2. **Rent Prediction Engine**
Uses machine learning to estimate fair market rent based on:
- Property location (down to neighborhood)
- Amenities and features
- Property condition and age
- Recent rental transactions
- Market trends (3-month rolling average)
- Seasonal adjustments
- Comparable properties within 1km radius

**Output**: Estimated rent range + confidence interval

### 3. **Roommate Matching Algorithm**
Matches tenants based on:
- Lifestyle compatibility (smoke/drink, cleanliness scores)
- Budget alignment
- Work schedule (shift/freelance/9-to-5)
- Interests and hobbies
- Guest frequency preferences
- Shared amenity usage

**Scoring**: 1-100 compatibility score

### 4. **Tenant Risk Assessment** (Landlord Feature)
Analyzes tenant risk factors:
- Payment history (on-time percentage)
- Dispute record
- Verification completeness
- References and background
- Credit behavior
- Previous landlord feedback

**Output**: Risk level (Low/Medium/High) with risk factors

### 5. **Property Performance Insights**
Analyzes landlord portfolio:
- Occupancy rate trends
- Revenue per property
- Tenant retention rate
- Maintenance cost analysis
- Comparable property performance
- Market demand in area
- Seasonal patterns

---

## 💰 Pricing Model

### Tenant Plans

| Plan | Price | Features |
|------|-------|----------|
| **Tenant Starter** | Free | 5 saved properties, listing view, landlord directory |
| **Tenant Premium** | PKR 499/month | Unlimited saves, direct messaging, schedule viewings, AI rent predictions |

### Landlord Plans

| Plan | Price | Features |
|------|-------|----------|
| **Landlord Professional** | PKR 1,999/month | Property management, basic tenant screening, payment tracking |
| **Landlord Premium+** | PKR 4,999/month | All Professional + AI Assistant, advanced analytics, rent optimization, risk assessment |

### Additional Services
- Document verification: Included in Professional+
- Priority support: Available in Premium tiers
- Custom branding: Enterprise plan

---

## 🌍 Internationalization (i18n)

### Supported Languages
1. **English** (en) - Default, LTR layout
2. **Urdu** (ur) - RTL layout, Noto Nastaliq Urdu font

### Implementation
- **Location**: `lib/i18n/`
- **Context**: `useI18n()` hook for all components
- **Keys System**: Nested object structure for translations

### Translation Structure Example
```typescript
{
  nav: { home: "Home", properties: "Properties", ... },
  hero: { title: "...", subtitle: "...", ... },
  features: { 
    title: "...", 
    trustScore: { title: "...", description: "..." },
    ...
  },
  howItWorks: {
    step1: { title: "...", description: "...", icon: ... },
    ...
  },
}
```

### RTL Support
- Automatic text direction based on language
- Flexbox direction reversal
- Padding/margin adjustments
- Conditional Urdu font loading
- Font used: Noto Nastaliq Urdu (Google Fonts CDN)

---

## 🎨 Design System

### Color Scheme
- **Light Mode**: White background, dark text, soft grays
- **Dark Mode**: Dark charcoal background, light text
- **Custom Themes**: "Real Estate" theme (green/gold), "Midnight" theme (purple/blue)

### Typography
- **Primary Font**: Inter (body, UI)
- **Mono Font**: Geist Mono (code)
- **Arabic/Urdu**: Noto Nastaliq Urdu

### Spacing System
Tailwind's default 4px base unit with responsive breakpoints:
- `sm`: 640px - Mobile
- `md`: 768px - Tablet
- `lg`: 1024px - Small laptop
- `xl`: 1280px - Large laptop

### Component Themes
All components support:
- Light/Dark modes
- Custom color variants
- Size variants (sm, md, lg)
- Disabled/loading states
- Hover/focus/active states

---

## 🚀 Development Guide

### Setup Instructions

#### Prerequisites
- Node.js 18+ (v20+ recommended)
- pnpm package manager (or npm/yarn)
- Git

#### Installation
```bash
# Clone repository
git clone https://github.com/makaanx/makaanx.git
cd makaanx

# Install dependencies
pnpm install

# Create .env.local (if needed)
cp .env.example .env.local
```

#### Available Scripts
```bash
# Development server (http://localhost:3000)
pnpm dev

# Production build
pnpm build

# Start production server
pnpm start

# Lint code
pnpm lint

# Type checking
pnpm type-check
```

### Project Scripts (package.json)
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint ."
  }
}
```

### Key Configuration Files

#### TypeScript (tsconfig.json)
- Strict mode enabled
- JSX: react-jsx
- Module resolution: bundler
- Path alias: `@/*` → root directory

#### Next.js (next.config.mjs)
- TypeScript build error ignoring (ignoreBuildErrors: true)
- Unoptimized images (unoptimized: true)

#### Tailwind CSS (tailwind.config.js)
- Custom color extensions
- Dark mode support
- Custom animation definitions
- Responsive breakpoints

### Environment Variables
```bash
# Database (if needed)
NEXT_PUBLIC_API_URL=http://localhost:3000

# Payment Gateway
NEXT_PUBLIC_STRIPE_KEY=pk_test_...

# Analytics
NEXT_PUBLIC_ANALYTICS_ID=...
```

### Development Workflows

#### Adding a New Component
1. Create file in `components/ui/ComponentName.tsx`
2. Export from component barrel file if needed
3. Add TypeScript interfaces for props
4. Include Radix UI primitive if interactive
5. Test responsive design
6. Update Storybook (if used)

#### Adding a New Page
1. Create directory structure under `app/`
2. Add `page.tsx` and `layout.tsx` if needed
3. Include metadata/SEO (use layout.tsx metadata)
4. Make page client or server component as needed
5. Wire up navigation in navbar/sidebar

#### Adding Translations
1. Edit `lib/i18n/translations.ts`
2. Add both `en` and `ur` translations
3. Use `useI18n()` hook in component
4. Test RTL layout

#### Styling Guidelines
- Use Tailwind classes (no inline CSS)
- Follow component library pattern
- Support dark mode with `dark:` prefix
- Use `cn()` utility for conditional classes
- Respect accessibility (keyboard navigation, ARIA)

### Code Quality Standards
- TypeScript strict mode enabled
- ESLint configured (check with `pnpm lint`)
- Components should be reusable
- Props should be TypeScript-typed
- Avoid prop drilling (use Context API)

### Performance Optimization
- Code splitting via dynamic imports
- Image optimization (consider using next/image)
- Component lazy loading
- Memoization for expensive computations
- CSS currently unoptimized (next.config.mjs)

---

## 📊 Analytics & Tracking

### Vercel Analytics Integration
- Page view tracking
- User interaction events
- Performance metrics
- Geographic data

---

## 🔐 Security Features

### Implemented
- HTTPS/TLS (on production)
- CNIC verification for landlords
- Document verification workflows
- E-signature agreements
- Payment PCI compliance

### Recommended
- Implement API rate limiting
- Add CSRF protection
- Secure cookie flags
- Input validation & sanitization
- SQL injection prevention (backend)
- XSS protection (CSP headers)

---

## 📱 Responsive Design

### Breakpoints
- **Mobile**: 320px - 640px
- **Tablet**: 640px - 1024px
- **Desktop**: 1024px - 1280px
- **Large Desktop**: 1280px+

### Mobile Optimizations
- Touch-friendly button sizes (min 44px height)
- Optimized images for mobile
- Simplified navigation (hamburger menu)
- Vertical layouts for mobile
- Mobile hook: `useIsMobile()` for responsive logic

---

## 🎯 Future Roadmap

### Planned Features
1. **Video Walkthroughs**: Virtual property tours
2. **Blockchain Verification**: Immutable property records
3. **Mobile Apps**: Native iOS/Android
4. **AI Chat Multilingual**: Support more languages
5. **Integration Partnerships**: Real estate portals, banks
6. **Advanced Analytics**: ML-powered tenant predictions
7. **Video Calls**: Built-in video conference for viewings

---

## 📞 Support & Contact

### Office Locations
**Lahore Office**
- Address: Floor 3, Arfa Software Technology Park, Ferozepur Road
- Phone: +92 42 1234567
- Email: lahore@makaanx.pk

**Karachi Office**
- Address: Suite 501, Ocean Tower, Clifton Block 9
- Phone: +92 21 9876543
- Email: karachi@makaanx.pk

**Islamabad Office**
- Address: G-9 Markaz, Convention Center Road
- Phone: +92 51 2345678
- Email: islamabad@makaanx.pk

### Support Channels
- Email: support@makaanx.pk
- Contact form: `/contact`
- Help center: `/help`
- Admin dashboard: `/admin/messages`

---

## 📄 Legal & Compliance

### Privacy Policy
Full policy available at: `/privacy`

### Terms of Service
Full terms available at: `/terms`

### Data Protection
- GDPR compliant (EU users)
- Pakistan Data Protection Act compliant
- Regular security audits
- Encrypted data transmission

---

## 🏆 Performance Metrics

### Target Metrics
- **First Contentful Paint (FCP)**: < 1.5s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **Page Speed Score**: > 90 (Google PageSpeed)

---

## 📚 Additional Resources

### Project Documentation
- Landlord Panel Guide: `docs/LANDLORD_PANEL.md`
- Component Documentation: Inline JSDoc comments
- API Documentation: (Backend documentation if available)

### External Resources
- Next.js Docs: https://nextjs.org/docs
- Tailwind CSS: https://tailwindcss.com/docs
- Radix UI: https://www.radix-ui.com/docs
- React Hook Form: https://react-hook-form.com/
- Framer Motion: https://www.framer.com/motion/

---

## 📝 Version Information

**Project**: MakaanX - AI Powered Rental Ecosystem
**Version**: 0.1.0
**Status**: Active Development
**Last Updated**: May 4, 2026
**Repository**: GitHub (private)

---

## 👨‍💻 Development Team

Maintained by: MakaanX Development Team

---

## 📄 License

All rights reserved © MakaanX 2025-2026
