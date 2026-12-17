import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { validateUsername, validatePassword, toInternalAuthEmail } from '@/lib/utils/authValidation';

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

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

    if (!serviceRoleKey || serviceRoleKey.includes('your-service-role-key')) {
      return NextResponse.json(
        {
          success: false,
          message: 'Server authentication key (SUPABASE_SERVICE_ROLE_KEY) is not configured.',
        },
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

    const projectRef = (() => {
      try {
        return new URL(supabaseUrl).hostname.split('.')[0];
      } catch {
        return 'invalid-url';
      }
    })();

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const internalEmail = toInternalAuthEmail(usernameCheck.normalized);

    // Create confirmed user directly via Admin API (bypasses public email rate limit & sends no emails)
    const { data: createdData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: internalEmail,
      password,
      email_confirm: true,
      user_metadata: {
        name,
        username: usernameCheck.normalized,
      },
    });

    if (createError) {
      console.error('[api/auth/register] admin.createUser failed:', {
        projectRef,
        anonKeyPrefix: supabaseAnonKey.slice(0, 14),
        serviceKeyPrefix: serviceRoleKey.slice(0, 10),
        error: createError.message,
      });

      const msg = createError.message.toLowerCase();
      if (
        msg.includes('already been registered') ||
        msg.includes('already registered') ||
        msg.includes('already exists') ||
        msg.includes('duplicate')
      ) {
        return NextResponse.json(
          { success: false, message: 'This username is already taken. Please choose another.' },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { success: false, message: createError.message },
        { status: 400 }
      );
    }

    if (!createdData?.user) {
      return NextResponse.json(
        { success: false, message: 'Account creation failed. Please try again.' },
        { status: 500 }
      );
    }

    // Establish an authenticated session for the newly created user
    const supabaseAnon = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { data: signInData, error: signInError } = await supabaseAnon.auth.signInWithPassword({
      email: internalEmail,
      password,
    });

    if (signInError || !signInData.session || !signInData.user) {
      console.error('[api/auth/register] signInWithPassword failed:', {
        projectRef,
        anonKeyPrefix: supabaseAnonKey.slice(0, 14),
        error: signInError?.message || 'missing-session',
      });
      return NextResponse.json(
        {
          success: false,
          message: 'Account created, please sign in with your username and password.',
        },
        { status: 201 }
      );
    }

    return NextResponse.json({
      success: true,
      session: {
        access_token: signInData.session.access_token,
        refresh_token: signInData.session.refresh_token,
      },
      user: {
        id: signInData.user.id,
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
