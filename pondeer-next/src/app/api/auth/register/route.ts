import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { hashPassword, createToken, setAuthCookie } from '@/lib/auth';
import type { RegisterData, ApiSuccess, ApiError } from '@/types';

export async function POST(request: Request) {
  try {
    const body: RegisterData = await request.json();
    const { email, password, firstName, lastName, role = 'USER' } = body;
    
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
    
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    
    if (existingUser) {
      const errorResponse: ApiError = {
        success: false,
        error: 'An account with this email already exists',
        statusCode: 409,
      };
      return NextResponse.json(errorResponse, { status: 409 });
    }
    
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
    
    await setAuthCookie(token);
    
    const successResponse: ApiSuccess = {
      success: true,
      data: { user: newUser },
      message: 'Account created successfully',
    };
    
    return NextResponse.json(successResponse, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Failed to create account. Please try again.',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
