"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from 'react';

export default function Header() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);
  
  // Определяем админский режим только по маршруту, чтобы избежать SSR/CSR рассинхронизации
  const isAdmin = pathname?.startsWith('/admin') ?? false;

  // Отслеживаем прокрутку для эффекта липкой шапки
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Обновляем состояние авторизации при смене маршрута
  useEffect(() => {
    try {
      setIsAuthed(!!localStorage.getItem('user'));
    } catch {}
  }, [pathname]);

  const handleRefresh = () => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    current.set('refresh', Date.now().toString());
    router.push(`${pathname}?${current.toString()}`);
  };

  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  // Улучшенные стили для табов с градиентами и тенями
  const tabBase = "relative rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-300 ease-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500/50 active:scale-95";
  
  // Умная логика для определения активного состояния клиентских страниц
  const isClientActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href) ?? false;
  };

  const clientTab = (href: string) => {
    const isActive = isClientActive(href);
    return isActive
      ? `${tabBase} bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:from-blue-500 hover:via-purple-500 hover:to-indigo-500 animate-pulse`
      : `${tabBase} text-gray-700 dark:text-gray-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-gray-700/80 dark:hover:to-gray-600/80 hover:text-blue-700 dark:hover:text-blue-300 hover:shadow-md backdrop-blur-sm border border-transparent hover:border-blue-200/50 dark:hover:border-blue-700/50`;
  };

  // Логика для админских табов
  const view = searchParams.get('view') ?? '';
  const cal = searchParams.get('cal') ?? '';
  const isToday = searchParams.get('date') === 'today';
  
  const adminTab = (active: boolean) => active
    ? `${tabBase} bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:from-emerald-500 hover:via-teal-500 hover:to-cyan-500 animate-pulse`
    : `${tabBase} text-gray-700 dark:text-gray-200 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 dark:hover:from-gray-700/80 dark:hover:to-gray-600/80 hover:text-emerald-700 dark:hover:text-emerald-300 hover:shadow-md backdrop-blur-sm border border-transparent hover:border-emerald-200/50 dark:hover:border-emerald-700/50`;

  const exportClientsCsv = async () => {
    try {
      const res = await fetch('/api/users', { cache: 'no-store' });
      const json = await res.json();
      const users = Array.isArray(json) ? json : (json.users ?? []);
      const from = fromDate ? new Date(fromDate) : new Date('1970-01-01');
      const to = toDate ? new Date(toDate) : new Date('2999-12-31');
      const toInclusive = new Date(to.getTime());
      const filtered = users.filter((u: any) => {
        const d = new Date(u.createdAt);
        return d >= from && d <= toInclusive;
      });
      const headers = ['id','name','phone','plate','car','createdAt'];
      const rows = filtered.map((u: any) => [u.id, u.name, u.phone, u.plate, u.car, u.createdAt]);
      const esc = (v: any) => String(v ?? '').replace(/\"/g,'\"\"');
      const csv = [headers.join(';'), ...rows.map((r: (string | number)[]) => r.map((x: string | number) => `"${esc(x)}"`).join(';'))].join('\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clients_${fromDate || 'all'}_${toDate || 'all'}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('CSV export failed', e);
    }
  };

  // Иконки для мобильных (SVG)
  const ServiceIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
    </svg>
  );

  const BookingIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );

  const RegisterIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
    </svg>
  );

  const AccountIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );

  const LoginIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" />
    </svg>
  );

  if (isAdmin) {
    return (
      <header className={`sticky top-0 z-50 px-6 py-4 border-b transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-gray-200/50 dark:border-gray-700/50 shadow-lg shadow-black/5' 
          : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700'
      } flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
        <Link href="/admin" className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent hover:from-emerald-500 hover:to-teal-500 transition-all duration-300">
          TruDetailing Admin
        </Link>

        {/* Навигация и инструменты — улучшенная панель */}
        <div className="w-full sm:w-auto rounded-xl border border-gray-200/60 dark:border-gray-700/60 bg-gradient-to-r from-gray-50/80 to-gray-100/80 dark:from-gray-800/80 dark:to-gray-700/80 backdrop-blur-sm p-3 shadow-sm">
          <nav className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link href="/admin?view=calendar" className={adminTab(view === 'calendar')}>Календарь</Link>
            <Link href="/admin?view=list" className={adminTab(view === 'list')}>Список</Link>
          </nav>

          {/* Экспорт CSV с датами */}
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-200/50 dark:border-gray-600/50">
            <input 
              type="date" 
              value={fromDate} 
              onChange={e=>setFromDate(e.target.value)} 
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all duration-200" 
            />
            <input 
              type="date" 
              value={toDate} 
              onChange={e=>setToDate(e.target.value)} 
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all duration-200" 
            />
            <button onClick={exportClientsCsv} className={`${tabBase} text-gray-700 dark:text-gray-200 hover:bg-white/80 dark:hover:bg-gray-700/80 hover:text-gray-900 dark:hover:text-white hover:shadow-md backdrop-blur-sm`}>CSV клиенты</button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`sticky top-0 z-50 px-6 py-4 border-b transition-all duration-300 ${
      isScrolled 
        ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-gray-200/50 dark:border-gray-700/50 shadow-lg shadow-black/5' 
        : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700'
    } flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
      <Link href="/" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hover:from-blue-500 hover:to-purple-500 transition-all duration-300">
        TruDetailing
      </Link>
      
      {/* Блок навигации как улучшенная таб-панель */}
      <div className="w-full sm:w-auto rounded-xl border border-gray-200/60 dark:border-gray-700/60 bg-gradient-to-r from-gray-50/80 to-gray-100/80 dark:from-gray-800/80 dark:to-gray-700/80 backdrop-blur-sm p-3 shadow-sm">
        <nav className="flex flex-wrap gap-2 sm:gap-3">
          <Link href="/services" className={clientTab('/services')}>
            <span className="flex items-center gap-2">
              <span className="sm:hidden"><ServiceIcon /></span>
              <span className="hidden sm:inline">Услуги</span>
            </span>
          </Link>
          <Link href="/booking" className={clientTab('/booking')}>
            <span className="flex items-center gap-2">
              <span className="sm:hidden"><BookingIcon /></span>
              <span className="hidden sm:inline">Запись</span>
            </span>
          </Link>
          {!isAuthed && (
            <Link href="/register" className={clientTab('/register')}>
              <span className="flex items-center gap-2">
                <span className="sm:hidden"><RegisterIcon /></span>
                <span className="hidden sm:inline">Регистрация</span>
              </span>
            </Link>
          )}
          {!isAuthed && (
            <Link href="/login" className={clientTab('/login')}>
              <span className="flex items-center gap-2">
                <span className="sm:hidden"><LoginIcon /></span>
                <span className="hidden sm:inline">Войти</span>
              </span>
            </Link>
          )}
          {isAuthed && (
            <Link href="/account" className={clientTab('/account')}>
              <span className="flex items-center gap-2">
                <span className="sm:hidden"><AccountIcon /></span>
                <span className="hidden sm:inline">Личный кабинет</span>
              </span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}