import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { verifyPassword, createToken, setAuthCookie } from '@/lib/auth';
import type { LoginCredentials, ApiSuccess, ApiError } from '@/types';

export async function POST(request: Request) {
  try {
    const body: LoginCredentials = await request.json();
    const { email, password } = body;
    
    if (!email || !password) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Email and password are required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    
    if (!user) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid email or password',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }
    
    const isValidPassword = await verifyPassword(password, user.password);
    
    if (!isValidPassword) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid email or password',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }
    
    const token = createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    
    await setAuthCookie(token);
    
    await prisma.session.create({
      data: {
        userId: user.id,
        token: token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
    
    const { password: _, ...safeUserData } = user;
    
    const successResponse: ApiSuccess = {
      success: true,
      data: { user: safeUserData },
      message: 'Login successful',
    };
    
    return NextResponse.json(successResponse, { status: 200 });
  } catch (error) {
    console.error('Login error:', error);
    
    const errorResponse: ApiError = {
      success: false,
      error: 'Login failed. Please try again.',
      statusCode: 500,
    };
    
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
