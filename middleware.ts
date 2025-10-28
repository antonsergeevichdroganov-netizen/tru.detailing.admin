import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = url.hostname.toLowerCase();

  // Если заходим через домен админки — перенаправляем корень на /admin
  if (host === 'tru.detailing.admin.ru') {
    if (!url.pathname.startsWith('/admin')) {
      url.pathname = '/admin';
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};