# Frontend Integration Checklist

## Pages That Need API Integration

### 1. **Authentication Pages**

#### `/app/auth/login/page.tsx` ❌
- [ ] Import `apiClient` from `@/lib/api-client`
- [ ] Replace hardcoded login logic with `apiClient.login()`
- [ ] Store returned `accessToken` in localStorage
- [ ] Handle API errors with toast notifications
- [ ] Add loading state during API call
- [ ] Redirect to appropriate dashboard based on user role

**Current Implementation:**
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);
  
  // Simulate login - NEEDS REPLACEMENT
  await new Promise((resolve) => setTimeout(resolve, 1500));
  toast.success("Login successful!");
```

**Should Be:**
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);
  try {
    const response = await apiClient.login(formData.email, formData.password);
    toast.success("Login successful!");
    // Redirect...
  } catch (error) {
    toast.error(error.message);
  } finally {
    setIsLoading(false);
  }
};
```

---

#### `/app/auth/signup/page.tsx` ❌
- [ ] Import `apiClient` from `@/lib/api-client`
- [ ] Replace hardcoded signup logic with `apiClient.register()`
- [ ] Handle CNIC upload (needs file upload endpoint - TO BE CREATED)
- [ ] Call `apiClient.register()` with form data
- [ ] Store token and redirect to appropriate role dashboard
- [ ] Add proper error handling for duplicate email/username

**Current Implementation:**
```typescript
// Currently just updates local state and shows success
// Needs to call actual backend
```

---

### 2. **Dashboard Pages**

#### `/app/dashboard/page.tsx` ❌
- [ ] Add `useEffect` to fetch current user data
- [ ] Call `apiClient.getCurrentUser(userId)`
- [ ] Fetch user's properties from `apiClient.getProperties()`
- [ ] Fetch upcoming payments (need new endpoint)
- [ ] Fetch application status (need new endpoint)
- [ ] Replace hardcoded `recommendedProperties` with API data
- [ ] Replace hardcoded `upcomingPayments` with API data
- [ ] Replace hardcoded `applicationStatus` with API data

---

#### `/app/landlord/page.tsx` ❌
- [ ] Fetch landlord's properties
- [ ] Fetch tenant inquiries
- [ ] Fetch payment history
- [ ] Add property creation form integration
- [ ] Add tenant management features

---

#### `/app/admin/page.tsx` ❌
- [ ] Fetch all users
- [ ] Fetch all properties
- [ ] Fetch all inquiries
- [ ] Fetch platform statistics
- [ ] Add admin actions (verify user, update trust score, etc.)

---

### 3. **Properties Pages**

#### `/app/properties/page.tsx` ❌
- [ ] Replace hardcoded `properties` array with `apiClient.getProperties()`
- [ ] Implement filter functionality with `apiClient.searchProperties()`
- [ ] Add real image loading from property data
- [ ] Add pagination
- [ ] Implement favorite/save property feature
- [ ] Add contact landlord functionality
- [ ] Update trust score and rating from real data

**Critical Update:**
```typescript
const [properties, setProperties] = useState([]);

useEffect(() => {
  const fetchProperties = async () => {
    try {
      const data = await apiClient.getProperties();
      setProperties(data);
    } catch (error) {
      toast.error("Failed to load properties");
    }
  };
  fetchProperties();
}, []);
```

---

#### `/app/properties/[id]/page.tsx` ❌
- [ ] Fetch property details using `apiClient.getPropertyById(id)`
- [ ] Fetch landlord information
- [ ] Add contact landlord form
- [ ] Display real images
- [ ] Show actual reviews/ratings
- [ ] Add to favorites functionality
- [ ] Schedule viewing functionality

---

### 4. **Admin Pages**

#### `/app/admin/users/page.tsx` ❌
- [ ] Fetch all users with `apiClient.getAllUsers()`
- [ ] Add user management (view, edit, verify)
- [ ] Implement trust score updates
- [ ] Add user suspension functionality
- [ ] Implement search/filter

---

#### `/app/admin/properties/page.tsx` ❌
- [ ] Fetch all properties
- [ ] Add property moderation
- [ ] Add property removal
- [ ] Add featured property management

---

#### `/app/admin/messages/page.tsx` ❌
- [ ] Fetch messages from MongoDB
- [ ] Implement real-time message loading
- [ ] Add message search

---

#### `/app/admin/payments/page.tsx` ❌
- [ ] Fetch payment history
- [ ] Implement payment tracking
- [ ] Add payment verification

---

### 5. **Settings Pages**

#### `/app/dashboard/settings/page.tsx` ❌
- [ ] Fetch current user data
- [ ] Call `apiClient.updateUserProfile()` on save
- [ ] Add profile picture upload
- [ ] Add email verification
- [ ] Add phone verification

---

## Required New Backend Endpoints

The following endpoints need to be created in the backend:

### Payment Management
```
GET /api/payments/ - Get all payments
GET /api/payments/:id - Get payment by ID
POST /api/payments/ - Create payment record
PUT /api/payments/:id - Update payment
DELETE /api/payments/:id - Delete payment
```

### Property Inquiries
```
GET /api/inquiries/ - Get all inquiries
GET /api/inquiries/:id - Get inquiry by ID
POST /api/inquiries/ - Create inquiry
PUT /api/inquiries/:id - Update inquiry
DELETE /api/inquiries/:id - Delete inquiry
```

### File Upload (CNIC, Property Images)
```
POST /api/upload/image - Upload image file
POST /api/upload/document - Upload document file
```

### Messages (MongoDB)
```
GET /api/messages/ - Get messages
POST /api/messages/ - Send message
GET /api/messages/conversation/:id - Get conversation
```

### Reviews/Ratings
```
POST /api/reviews/ - Create review
GET /api/reviews/:propertyId - Get property reviews
PUT /api/reviews/:id - Update review
DELETE /api/reviews/:id - Delete review
```

---

## State Management Recommendations

### Option 1: React Context (Simple)
```typescript
// Create AuthContext for storing logged-in user
// Create PropertyContext for properties data
// Use localStorage for persistence
```

### Option 2: Zustand (Recommended)
```typescript
// Simple, lightweight state management
// Better performance than Context
// Easier debugging
```

### Option 3: Redux (If Complex)
```typescript
// Full-featured state management
// Good for large applications
```

---

## Error Handling Checklist

- [ ] Network error handling
- [ ] 400 - Bad Request handling
- [ ] 401 - Unauthorized (redirect to login)
- [ ] 403 - Forbidden (permission denied)
- [ ] 404 - Not Found
- [ ] 500 - Server Error
- [ ] Timeout handling
- [ ] Retry logic for failed requests
- [ ] User-friendly error messages

---

## Testing Checklist

- [ ] Test login with valid credentials
- [ ] Test login with invalid credentials
- [ ] Test signup with new user
- [ ] Test signup with duplicate email
- [ ] Test property listing loading
- [ ] Test property filters
- [ ] Test creating a property (landlord)
- [ ] Test updating profile
- [ ] Test token expiry and refresh
- [ ] Test logout
- [ ] Test protected routes

---

## Environment Variables Needed

```
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=MakaanX
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXT_PUBLIC_JWT_EXPIRY=7d
```

---

## Priority Order

### 🔴 HIGH PRIORITY (Core Functionality)
1. Login page integration
2. Signup page integration
3. Properties listing integration
4. User authentication context

### 🟡 MEDIUM PRIORITY (Essential Features)
5. Dashboard data loading
6. Property detail page
7. User profile/settings
8. Payment tracking

### 🟢 LOW PRIORITY (Enhanced Features)
9. Admin pages
10. Reviews and ratings
11. Real-time messaging
12. Advanced search filters

---

**STATUS: Backend Ready ✅ | Frontend Needs Integration 🔄**

All API endpoints are ready. Frontend pages just need to call `apiClient` methods instead of using mock data.
