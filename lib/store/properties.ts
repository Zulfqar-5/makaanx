"use client";

export interface ListedProperty {
  id: number;
  title: string;
  type: string;
  address: string;
  rent: number;
  bedrooms: number;
  bathrooms: number;
  kitchens: number;
  area: number;
  image: string;
  verified: boolean;
  trustScore: number;
  featured: boolean;
  rating: number;
  reviews: number;
  status: "active" | "pending" | "inactive";
  landlordId?: string;
  createdAt: Date;
}

// Default properties that are always shown
const defaultProperties: ListedProperty[] = [
  {
    id: 1,
    title: "Modern Apartment in DHA Phase 5",
    type: "Apartment",
    address: "Block J, DHA Phase 5, Lahore",
    rent: 45000,
    bedrooms: 2,
    bathrooms: 2,
    kitchens: 1,
    area: 1200,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800",
    verified: true,
    trustScore: 92,
    featured: true,
    rating: 4.8,
    reviews: 24,
    status: "active",
    createdAt: new Date("2024-01-15"),
  },
  {
    id: 2,
    title: "Luxury Villa in Bahria Town",
    type: "House",
    address: "Sector F, Bahria Town, Lahore",
    rent: 85000,
    bedrooms: 4,
    bathrooms: 3,
    kitchens: 2,
    area: 3500,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
    verified: true,
    trustScore: 88,
    featured: true,
    rating: 4.9,
    reviews: 18,
    status: "active",
    createdAt: new Date("2024-01-10"),
  },
  {
    id: 3,
    title: "Studio Apartment near LUMS",
    type: "Apartment",
    address: "Block A, DHA Phase 5, Lahore",
    rent: 25000,
    bedrooms: 1,
    bathrooms: 1,
    kitchens: 1,
    area: 600,
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
    verified: true,
    trustScore: 95,
    featured: false,
    rating: 4.7,
    reviews: 31,
    status: "active",
    createdAt: new Date("2024-01-05"),
  },
  {
    id: 4,
    title: "Executive Flat in Gulberg",
    type: "Apartment",
    address: "Main Boulevard, Gulberg III, Lahore",
    rent: 55000,
    bedrooms: 3,
    bathrooms: 2,
    kitchens: 1,
    area: 1500,
    image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
    verified: true,
    trustScore: 90,
    featured: false,
    rating: 4.6,
    reviews: 12,
    status: "active",
    createdAt: new Date("2024-02-01"),
  },
  {
    id: 5,
    title: "Penthouse with City View",
    type: "Apartment",
    address: "Block B, Johar Town, Lahore",
    rent: 75000,
    bedrooms: 3,
    bathrooms: 2,
    kitchens: 1,
    area: 2000,
    image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800",
    verified: false,
    trustScore: 78,
    featured: false,
    rating: 4.4,
    reviews: 8,
    status: "active",
    createdAt: new Date("2024-02-10"),
  },
  {
    id: 6,
    title: "Family Home in Model Town",
    type: "House",
    address: "Block C, Model Town, Lahore",
    rent: 65000,
    bedrooms: 4,
    bathrooms: 3,
    kitchens: 2,
    area: 2800,
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800",
    verified: true,
    trustScore: 85,
    featured: false,
    rating: 4.5,
    reviews: 15,
    status: "active",
    createdAt: new Date("2024-02-15"),
  },
];

// Storage key for localStorage
const STORAGE_KEY = "makaanx-listed-properties";

// Get all listed properties (default + user added)
export function getListedProperties(): ListedProperty[] {
  if (typeof window === "undefined") {
    return defaultProperties;
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const userProperties = JSON.parse(stored) as ListedProperty[];
      // Combine default properties with user-added properties
      return [...defaultProperties, ...userProperties];
    }
  } catch (error) {
    console.error("Error loading properties from localStorage:", error);
  }
  
  return defaultProperties;
}

// Get only active properties for display
export function getActiveProperties(): ListedProperty[] {
  return getListedProperties().filter(p => p.status === "active");
}

// Get featured properties (for landing page)
export function getFeaturedProperties(): ListedProperty[] {
  return getActiveProperties()
    .sort((a, b) => {
      // Featured first, then by creation date (newest first)
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, 6);
}

// Add a new property
export function addProperty(property: Omit<ListedProperty, "id" | "createdAt">): ListedProperty {
  const allProperties = getListedProperties();
  const maxId = Math.max(...allProperties.map(p => p.id), 0);
  
  const newProperty: ListedProperty = {
    ...property,
    id: maxId + 1,
    createdAt: new Date(),
  };
  
  // Get only user-added properties from storage
  let userProperties: ListedProperty[] = [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      userProperties = JSON.parse(stored);
    }
  } catch (error) {
    console.error("Error reading properties:", error);
  }
  
  // Add new property to user properties
  userProperties.push(newProperty);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(userProperties));
  
  // Dispatch custom event for real-time updates
  window.dispatchEvent(new CustomEvent("properties-updated"));
  
  return newProperty;
}

// Update a property
export function updateProperty(id: number, updates: Partial<ListedProperty>): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const userProperties: ListedProperty[] = JSON.parse(stored);
      const index = userProperties.findIndex(p => p.id === id);
      if (index !== -1) {
        userProperties[index] = { ...userProperties[index], ...updates };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userProperties));
        window.dispatchEvent(new CustomEvent("properties-updated"));
        return true;
      }
    }
  } catch (error) {
    console.error("Error updating property:", error);
  }
  return false;
}

// Delete a property
export function deleteProperty(id: number): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const userProperties: ListedProperty[] = JSON.parse(stored);
      const filtered = userProperties.filter(p => p.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      window.dispatchEvent(new CustomEvent("properties-updated"));
      return true;
    }
  } catch (error) {
    console.error("Error deleting property:", error);
  }
  return false;
}

// Subscribe to property changes
export function subscribeToProperties(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener("properties-updated", handler);
  return () => window.removeEventListener("properties-updated", handler);
}
