import { NextRequest, NextResponse } from 'next/server';

// Mock properties data
const mockProperties: Record<string, any> = {
  prop_1: {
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
  prop_2: {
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
  prop_3: {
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
};

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // TODO: Fetch from database instead of mock data
    // Example:
    // const property = await db.properties.findById(id);

    const property = mockProperties[id];

    if (!property) {
      return NextResponse.json(
        { error: 'Property not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(property, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching property:', error);
    return NextResponse.json(
      { error: 'Failed to fetch property' },
      { status: 500 }
    );
  }
}
