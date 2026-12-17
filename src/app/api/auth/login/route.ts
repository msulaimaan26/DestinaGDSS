import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { validateUsername, toInternalAuthEmail, toLegacyInternalAuthEmail } from '@/lib/utils/authValidation';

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
    const rawUsername = typeof body?.username === 'string' ? body.username : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    const usernameCheck = validateUsername(rawUsername);
    if (!usernameCheck.valid || !password) {
      return NextResponse.json(
        { success: false, message: 'Invalid username or password.' },
        { status: 401 }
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

    let { data, error } = await supabase.auth.signInWithPassword({
      email: internalEmail,
      password,
    });

    if (error || !data.session || !data.user) {
      const legacyEmail = toLegacyInternalAuthEmail(usernameCheck.normalized);
      const legacyAttempt = await supabase.auth.signInWithPassword({
        email: legacyEmail,
        password,
      });
      if (!legacyAttempt.error && legacyAttempt.data.session && legacyAttempt.data.user) {
        data = legacyAttempt.data;
        error = null;
      }
    }

    if (error || !data.session || !data.user) {
      return NextResponse.json(
        { success: false, message: 'Invalid username or password.' },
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
        username: usernameCheck.normalized,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Unexpected login error.' },
      { status: 500 }
    );
  }
}
