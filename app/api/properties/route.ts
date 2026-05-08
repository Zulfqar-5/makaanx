import { NextRequest, NextResponse } from 'next/server';

// Mock properties data
const mockProperties = [
  {
    id: 'prop_1',
    title: 'Luxury Apartment in Defence',
    description: 'Beautiful 3 BHK apartment with modern amenities',
    location: 'DHA Phase 5, Karachi',
    price: 150000,
    bedrooms: 3,
    bathrooms: 2,
    area: 2500,
    image: '/properties/apt1.jpg',
    owner_id: 'user_1',
    verified: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'prop_2',
    title: 'Cozy Studio in Gulshan',
    description: 'Compact studio perfect for students',
    location: 'Gulshan-e-Iqbal, Karachi',
    price: 40000,
    bedrooms: 1,
    bathrooms: 1,
    area: 800,
    image: '/properties/studio1.jpg',
    owner_id: 'user_2',
    verified: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'prop_3',
    title: 'Modern Villa with Garden',
    description: 'Spacious villa with private garden and parking',
    location: 'Bahria Town, Lahore',
    price: 250000,
    bedrooms: 4,
    bathrooms: 3,
    area: 4000,
    image: '/properties/villa1.jpg',
    owner_id: 'user_3',
    verified: true,
    created_at: new Date().toISOString(),
  },
];

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    
    // TODO: Apply filters based on searchParams if needed
    // const location = searchParams.get('location');
    // const minPrice = searchParams.get('minPrice');
    // const maxPrice = searchParams.get('maxPrice');
    // const bedrooms = searchParams.get('bedrooms');

    // TODO: Fetch from database instead of mock data
    // Example:
    // const properties = await db.properties.find({
    //   verified: true,
    //   ...(location && { location: { $regex: location, $options: 'i' } }),
    // }).limit(50);

    return NextResponse.json(mockProperties, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching properties:', error);
    return NextResponse.json(
      { error: 'Failed to fetch properties' },
      { status: 500 }
    );
  }
}
