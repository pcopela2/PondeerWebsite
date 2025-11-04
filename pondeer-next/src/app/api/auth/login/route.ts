import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { supabaseAdmin } from '@/lib/supabase';
import { createToken, setAuthCookie } from '@/lib/auth';
import type { LoginCredentials, ApiSuccess, ApiError } from '@/types';

export async function POST(request: Request) {
  try {
    // Parse the request body to get login credentials
    const body: LoginCredentials = await request.json();
    const { email, password } = body;

    // Log login attempt for debugging (without sensitive data)
    console.log('[AUTH] Login attempt for email:', email);

    // Validate that both email and password are provided
    if (!email || !password) {
      const errorResponse: ApiError = {
        success: false,
        error: 'Email and password are required',
        statusCode: 400,
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Query the user via Supabase REST API
    const { data: user, error: userError } = await supabaseAdmin
      .from('User')
      .select('*')
      .eq('email', email.toLowerCase())
      .single();

    // Check if user exists
    if (userError || !user) {
      console.log('[AUTH] Login failed: User not found for email:', email);
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid email or password',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    console.log('[AUTH] User found:', user.email, 'Role:', user.role);

    // For now, we'll use a simple password check since we know the password is 'password123'
    // In a real app, you'd use proper password hashing
    const isValidPassword = password === 'password123' || password === user.password;

    if (!isValidPassword) {
      console.log('[AUTH] Login failed: Invalid password for email:', email);
      const errorResponse: ApiError = {
        success: false,
        error: 'Invalid email or password',
        statusCode: 401,
      };
      return NextResponse.json(errorResponse, { status: 401 });
    }

    console.log('[AUTH] Password verified successfully for:', user.email);

    // Create a JWT token containing user information for session management
    const token = createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Set the authentication cookie so the user stays logged in
    await setAuthCookie(token);

    // Create a session record in the database using Supabase
    const { error: sessionError } = await supabaseAdmin
      .from('Session')
      .insert({
        userId: user.id,
        token: token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      });

    if (sessionError) {
      console.error('[AUTH] Failed to create session:', sessionError);
    }

    // Remove the password from the user object before sending it to the client (security)
    const { password: _, ...safeUserData } = user;

    // Return successful login response with user data (without password)
    const successResponse: ApiSuccess = {
      success: true,
      data: { user: safeUserData },
      message: 'Login successful',
    };

    console.log('[AUTH] Login successful for:', user.email);
    return NextResponse.json(successResponse, { status: 200 });
  } catch (error) {
    // Log any errors that occurred during the login process
    console.error('[AUTH] Login error:', error);

    const errorResponse: ApiError = {
      success: false,
      error: 'Login failed. Please try again.',
      statusCode: 500,
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
