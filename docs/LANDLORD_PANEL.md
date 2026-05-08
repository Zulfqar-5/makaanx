# MakaanX Landlord Panel Documentation

## Overview

The MakaanX Landlord Panel is a comprehensive property management dashboard designed for landlords in Pakistan. It provides tools for managing properties, tenants, payments, and analytics with support for both English and Urdu languages.

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Subscription Plans](#subscription-plans)
3. [Property Management](#property-management)
4. [Tenant Management](#tenant-management)
5. [Payment System](#payment-system)
6. [Analytics Dashboard](#analytics-dashboard)
7. [Profile & Settings](#profile--settings)
8. [Technical Architecture](#technical-architecture)

---

## Getting Started

### Accessing the Dashboard

Navigate to `/landlord` to access the landlord dashboard. The dashboard includes:

- **Sidebar Navigation**: Quick access to all modules
- **Top Search Bar**: Search properties and tenants across the platform
- **Quick Stats**: Overview of properties, tenants, and key metrics
- **Profile Badge**: Shows current subscription status (Free/Pro)

### Initial Setup

1. Complete your profile information in Settings
2. Add your first property with a unique Property ID
3. Add tenants and assign them to properties
4. Configure notification preferences

---

## Subscription Plans

### Free Plan (PKR 0/month)

**Included Features:**
- List up to 2 properties
- Basic tenant inquiries
- Standard email support
- Basic property listing

**Limitations:**
- Maximum 2 properties
- No AI-powered features
- No advanced analytics
- Standard support response time

### Professional Plan (PKR 1,999/month)

**Included Features:**
- Unlimited properties
- AI-powered tenant screening
- Smart payment collection with automated reminders
- Advanced analytics & reports
- AI rent prediction based on market data
- Priority 24/7 support
- Custom lease templates
- Escrow management system
- Bulk operations for properties and tenants
- Export reports (PDF, Excel)
- API access for integrations

**How to Upgrade:**
1. Go to Settings > Subscription
2. Click "Upgrade Now" on Professional plan
3. Enter card details:
   - Card Number (16 digits)
   - Name on Card
   - Expiry Date (MM/YY)
   - CVC (3 digits)
4. Review and confirm payment
5. Enjoy Pro features immediately

**Subscription Status Display:**
- Sidebar profile card shows "Pro" or "Free" badge
- Settings page header shows "Pro Account" or "Free Account"
- Professional members see a crown icon badge

---

## Property Management

### Property ID System

Each property is assigned a unique identifier in the format `MKX-XXX`:

- **MKX-001**: First property added
- **MKX-002**: Second property added
- Auto-increments for each new property

**Benefits:**
- Easy reference when assigning tenants
- Quick search and identification
- Copy-to-clipboard functionality
- Unique across the platform

### Adding a New Property

1. Click "Add Property" button
2. Property ID is auto-assigned (shown in header)
3. Fill required fields:
   - Property Title
   - Property Type (Apartment, House, Commercial, Room)
   - Address
   - Monthly Rent (PKR)
   - Bedrooms & Bathrooms
   - Area (sq.ft)
4. Optional fields:
   - Description
   - Kitchen Type
   - Photos (multiple supported)
   - Escrow Settings
5. Click "Add Property"

### Property Listing Toggle

Control public visibility of your properties:

- **Listed**: Property visible on public search
- **Unlisted**: Property hidden from public view

**How to Toggle:**
1. Open property dropdown menu
2. Click "List Property" or "Unlist Property"
3. Or use the toggle switch in View Details dialog

**Use Cases for Unlisting:**
- Property under maintenance
- Reserved for specific tenant
- Temporary unavailability
- Contract negotiations

### View Property Details

The View Details dialog shows:
- Property ID with copy button
- Full property information
- Listing status toggle
- Current tenant info
- Trust score (if occupied)
- Quick edit access

**Scrollable Interface:**
All dialogs support scrolling for easy viewing on smaller screens.

---

## Tenant Management

### Adding a New Tenant

1. Go to Tenants page
2. Click "Add Tenant"
3. **Property Assignment (Required)**:
   - Select property by ID from dropdown
   - Property details auto-fill (name, address, rent)
4. Enter tenant details:
   - Full Name
   - Email
   - Phone (+92 format)
5. Lease details:
   - Monthly Rent (auto-filled from property)
   - Lease Start Date
   - Lease End Date
6. Optional notes
7. Click "Add Tenant"

### Property Assignment by ID

The tenant form features smart property assignment:

```
Property: MKX-001
Title: Modern Apartment in DHA Phase 5
Address: Block J, DHA Phase 5, Lahore
Rent: PKR 45,000/month
```

Select any available property by its unique ID, and all details populate automatically.

### Tenant Status Types

| Status | Description | Badge Color |
|--------|-------------|-------------|
| Active | Current tenant, lease valid | Green |
| Pending | Awaiting move-in or approval | Yellow |
| Overdue | Payment overdue | Red |
| Expired | Lease expired | Gray |

### Payment Status

| Status | Description |
|--------|-------------|
| Paid | Current month rent received |
| Pending | Payment due, not yet received |
| Overdue | Past due date, requires action |

---

## Payment System

### Features

- Track rent payments per tenant
- Automated payment reminders (Pro)
- Payment history and receipts
- Escrow management for advance payments
- Multiple payment method support

### Escrow System

For properties with escrow enabled:
- Collect advance months upfront
- Secure fund holding
- Automated release schedule
- Dispute resolution support

---

## Analytics Dashboard

### Available Metrics

**Free Plan:**
- Total properties count
- Active tenants count
- Basic occupancy rate

**Professional Plan:**
- Revenue trends over time
- Occupancy rate analytics
- Payment collection rates
- Tenant retention metrics
- Market rent comparison
- AI-powered predictions
- Exportable reports

---

## Profile & Settings

### Profile Information

Manage your landlord profile:
- **Profile Photo**: Click camera icon to upload
- **First Name & Last Name**: Displayed across the platform
- **Email**: For notifications and communication
- **Phone**: Contact number for tenants

**Profile Sync:**
Changes to profile update across:
- Sidebar profile card
- Header dropdown
- Settings page
- All associated communications

### Notification Preferences

Configure how you receive updates:
- Email notifications
- SMS alerts (Pro)
- In-app notifications
- Marketing communications

### Security Settings

- Change password
- Two-factor authentication
- Active sessions management
- Login history

### Language & Theme

- **Languages**: English, Urdu (اردو)
- **Themes**: Light, Dark, System
- RTL support for Urdu

---

## Technical Architecture

### Profile Context System

The platform uses a centralized profile context for state management:

```typescript
interface ProfileData {
  firstName: string
  lastName: string
  email: string
  phone: string
  image: string
  subscription: "free" | "professional"
}
```

**Features:**
- Automatic localStorage persistence
- Real-time sync across components
- Subscription status management
- Profile photo handling

### Data Flow

```
ProfileProvider (Layout)
    ├── Sidebar (profile.image, profile.subscription)
    ├── Header (profile.image, profile.name)
    └── Settings Page
        ├── Profile Tab (updateProfile)
        └── Subscription Tab (upgradeToPro, downgradeToFree)
```

### Local Storage Keys

| Key | Purpose |
|-----|---------|
| `makaanx-profile` | Profile data (name, email, image) |
| `makaanx-theme` | Theme preference |
| `makaanx-language` | Language setting |

---

## API Reference

### Property Endpoints (Pro)

```
GET    /api/properties          - List all properties
POST   /api/properties          - Create property
GET    /api/properties/:id      - Get property details
PUT    /api/properties/:id      - Update property
DELETE /api/properties/:id      - Delete property
PATCH  /api/properties/:id/list - Toggle listing status
```

### Tenant Endpoints (Pro)

```
GET    /api/tenants             - List all tenants
POST   /api/tenants             - Add tenant
GET    /api/tenants/:id         - Get tenant details
PUT    /api/tenants/:id         - Update tenant
DELETE /api/tenants/:id         - Remove tenant
```

---

## Support

### Free Plan Support
- Email support (48-72 hour response)
- Help documentation
- Community forums

### Professional Plan Support
- Priority 24/7 support
- Live chat assistance
- Phone support
- Dedicated account manager
- Custom onboarding

### Contact

- **Email**: support@makaanx.pk
- **Phone**: +92 42 1234567
- **Address**: Lahore, Pakistan

---

## Changelog

### Version 2.0 (Current)
- Added unique Property ID system (MKX-XXX)
- Property listing/unlisting toggle
- Enhanced tenant assignment by Property ID
- Profile context for synced state management
- Scrollable dialogs for better UX
- Improved subscription flow with payment integration
- Real-time subscription status across all components

### Version 1.0
- Initial landlord dashboard
- Basic property management
- Tenant tracking
- Payment monitoring

---

*Last Updated: April 2026*
*MakaanX - Pakistan's Smart Property Management Platform*
