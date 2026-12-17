import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { validateUsername, validatePassword, toInternalAuthEmail } from '@/lib/utils/authValidation';

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    if (
      !supabaseUrl ||
      supabaseUrl.includes('your-project') ||
      !supabaseAnonKey ||
      supabaseAnonKey.includes('your-anon-key')
    ) {
      return NextResponse.json(
        { success: false, message: 'Authentication service is not configured.' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const rawUsername = typeof body?.username === 'string' ? body.username : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!name || name.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Please enter your full name (at least 2 characters).' },
        { status: 400 }
      );
    }

    const usernameCheck = validateUsername(rawUsername);
    if (!usernameCheck.valid) {
      return NextResponse.json(
        { success: false, message: usernameCheck.error },
        { status: 400 }
      );
    }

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

    const internalEmail = toInternalAuthEmail(usernameCheck.normalized);

    const { data, error } = await supabase.auth.signUp({
      email: internalEmail,
      password,
      options: {
        data: {
          name,
          username: usernameCheck.normalized,
        },
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes('already registered') || msg.includes('already exists')) {
        return NextResponse.json(
          { success: false, message: 'This username is already taken. Please choose another.' },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 }
      );
    }

    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return NextResponse.json(
        { success: false, message: 'This username is already taken. Please choose another.' },
        { status: 409 }
      );
    }

    if (!data.session || !data.user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Registration failed to establish a session. Please verify Supabase email confirmation is disabled.',
        },
        { status: 400 }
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
        name,
        username: usernameCheck.normalized,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Unexpected registration error.' },
      { status: 500 }
    );
  }
}
