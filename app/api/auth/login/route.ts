import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    // Validate required fields
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Missing required fields: username and password' },
        { status: 400 }
      );
    }

    // TODO: Verify credentials against database
    // Example:
    // const user = await db.users.findOne({ email: username });
    // if (!user || !verifyPassword(password, user.password_hash)) {
    //   return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    // }

    // For now, return a mock success response
    // In production, validate against your database
    return NextResponse.json(
      {
        message: 'Login successful',
        user: {
          id: 'mock_user_' + Date.now(),
          username: username.split('@')[0],
          email: username,
          user_type: 'tenant', // TODO: Get from database
          trust_score: 95,
          verified: true,
          first_name: 'User',
          last_name: 'Test',
        },
        accessToken: 'mock_token_' + Date.now(), // Replace with real JWT token generation
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed. Please try again later.' },
      { status: 500 }
    );
  }
}
