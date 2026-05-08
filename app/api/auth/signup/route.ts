import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    // Extract form fields
    const username = formData.get('username') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const user_type = formData.get('user_type') as string;
    const first_name = formData.get('first_name') as string;
    const last_name = formData.get('last_name') as string;
    const phone_number = formData.get('phone_number') as string;
    const trust_score = formData.get('trust_score') as string;
    const verified = formData.get('verified') as string;
    const cnic_image = formData.get('cnic_image') as File;

    // Validate required fields
    if (!username || !email || !password || !user_type) {
      return NextResponse.json(
        { error: 'Missing required fields: username, email, password, user_type' },
        { status: 400 }
      );
    }

    let cnicImagePath = null;

    // Handle CNIC image upload
    if (cnic_image) {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'cnic');
      await fs.promises.mkdir(uploadDir, { recursive: true });

      const buffer = Buffer.from(await cnic_image.arrayBuffer());
      const filename = `${username}_${Date.now()}_${cnic_image.name}`;
      const filepath = path.join(uploadDir, filename);
      
      await fs.promises.writeFile(filepath, buffer);
      cnicImagePath = `/uploads/cnic/${filename}`;
    }

    // TODO: Save user to database
    // Example:
    // const user = await db.users.create({
    //   username,
    //   email,
    //   password: hashedPassword,
    //   user_type,
    //   first_name,
    //   last_name,
    //   phone_number,
    //   trust_score: parseFloat(trust_score),
    //   verified: verified === 'true',
    //   cnic_image_path: cnicImagePath,
    // });

    return NextResponse.json(
      {
        message: 'Signup successful',
        user: {
          username,
          email,
          user_type,
          first_name,
          last_name,
          cnic_image_path: cnicImagePath,
        },
        accessToken: 'mock_token_' + Date.now(), // Replace with real token generation
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Signup failed. Please try again later.' },
      { status: 500 }
    );
  }
}
