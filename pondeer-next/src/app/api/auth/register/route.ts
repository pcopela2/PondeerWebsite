import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { hashPassword, createToken, setAuthCookie } from '@/lib/auth';
import type { RegisterData, ApiSuccess, ApiError } from '@/types';

export async function POST(request: Request) {
  try {
    // Parse the request body to get registration data
    const body: RegisterData = await request.json();
    const { email, password, firstName, lastName, role = 'USER' } = body;
    
    // Log registration attempt for debugging (without sensitive data)
    console.log('[AUTH] Registration attempt for email:', email, 'role:', role);
    
    // Validate that both email and password are provided
    if (!email || !password) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Email and password are required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid email format',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    if (password.length < 8) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Password must be at least 8 characters long',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    if (role !== 'USER' && role !== 'STORE_OWNER') {
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid role specified',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    // Check if a user with this email already exists in the database
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    
    // If user already exists, return an error to prevent duplicate accounts
    if (existingUser) {
      console.log('[AUTH] Registration failed: Email already exists:', email);
      const errorResponse: ApiError = {
        success: false,
        error: 'An account with this email already exists',
        statusCode: 409,
      };
      return NextResponse.json(errorResponse, { status: 409 });
    }
    
    // Hash the password before storing it in the database (security best practice)
    const passwordHash = await hashPassword(password);
    
    const newUser = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: passwordHash,
        role: role,
        firstName: firstName || null,
        lastName: lastName || null,
      },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        createdAt: true,
      },
    });
    
    const token = createToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });
    
    // Set the authentication cookie so the user is logged in after registration
    await setAuthCookie(token);
    
    // Return successful registration response with user data (without password)
    const successResponse: ApiSuccess = {
      success: true,
      data: { user: newUser },
      message: 'Account created successfully',
    };
    
    console.log('[AUTH] Registration successful for:', newUser.email);
    return NextResponse.json(successResponse, { status: 201 });
  } catch (error) {
    // Log any errors that occurred during the registration process
    console.error('[AUTH] Registration error:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to create account. Please try again.',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
