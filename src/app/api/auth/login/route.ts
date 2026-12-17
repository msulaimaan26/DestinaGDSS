import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  validateUsername,
  validatePassword,
  toInternalAuthEmail,
} from '@/lib/utils/authValidation';

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { success: false, message: 'Authentication service is not configured.' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);

    const usernameCheck = validateUsername(
      typeof body?.username === 'string' ? body.username : ''
    );

    if (!usernameCheck.valid) {
      return NextResponse.json(
        { success: false, message: usernameCheck.error },
        { status: 400 }
      );
    }

    const password =
      typeof body?.password === 'string' ? body.password : '';

    const passwordCheck = validatePassword(password);

    if (!passwordCheck.valid) {
      return NextResponse.json(
        { success: false, message: passwordCheck.error },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const internalEmail = toInternalAuthEmail(
      usernameCheck.normalized
    );

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: internalEmail,
        password,
      });

    if (error || !data.session || !data.user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid username or password.',
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      },
      user: {
        id: data.user.id,
        name: data.user.user_metadata?.name || usernameCheck.normalized,
        username: usernameCheck.normalized,
      },
    });
  } catch (error: any) {
    console.error('[api/auth/login] Error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unexpected login error.',
      },
      { status: 500 }
    );
  }
}