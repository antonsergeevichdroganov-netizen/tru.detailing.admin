'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import CalendarGrid from '@/components/ui/CalendarGrid';
import { FadeIn, SlideIn, StaggerContainer, StaggerItem } from '@/components/ui/animations';

interface User {
  id: string;
  name: string;
  phone: string;
  plate: string;
  car: string;
  createdAt: string;
}

interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  date: string;
  time: string;
  payment: 'card' | 'cash' | 'qr';
  createdAt: string;
  endTime?: string;
  durationMinutes?: number;
  userId?: string;
}

interface BookingWithClient {
  id: string;
  serviceTitle: string;
  date: string;
  time: string;
  payment: 'card' | 'cash' | 'qr';
  clientName: string;
  clientPhone: string;
  clientPlate: string;
  clientCar: string;
}

export default function AdminPage() {
  const searchParams = useSearchParams();
  const [users, setUsers] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState<'users' | 'calendar'>('users');
  const [loading, setLoading] = useState(true);

  const [exportFrom, setExportFrom] = useState<string>('');
  const [exportTo, setExportTo] = useState<string>('');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'name' | 'phone' | 'plate' | 'car'>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const applyPreset = (preset: 'today' | '7' | '30' | 'quarter' | 'year' | 'all') => {
    const today = new Date();
    const toStr = (d: Date) => d.toISOString().split('T')[0];
    if (preset === 'today') {
      const t = toStr(today);
      setExportFrom(t);
      setExportTo(t);
    } else if (preset === '7') {
      const from = new Date(today);
      from.setDate(today.getDate() - 6);
      setExportFrom(toStr(from));
      setExportTo(toStr(today));
    } else if (preset === '30') {
      const from = new Date(today);
      from.setDate(today.getDate() - 29);
      setExportFrom(toStr(from));
      setExportTo(toStr(today));
    } else if (preset === 'quarter') {
      const month = today.getMonth();
      const quarterStartMonth = month - (month % 3);
      const from = new Date(today.getFullYear(), quarterStartMonth, 1);
      setExportFrom(toStr(from));
      setExportTo(toStr(today));
    } else if (preset === 'year') {
      const from = new Date(today.getFullYear(), 0, 1);
      setExportFrom(toStr(from));
      setExportTo(toStr(today));
    } else {
      setExportFrom('');
      setExportTo('');
    }
  };

  const resetFilters = () => {
    setExportFrom('');
    setExportTo('');
    setSearchQuery('');
  };

  const exportClientsCsv = () => {
    const from = exportFrom ? new Date(exportFrom) : new Date('1970-01-01');
    const to = exportTo ? new Date(exportTo) : new Date('2999-12-31');
    const filtered = visibleBookings;
    const headers = ['id','serviceTitle','date','time','clientName','clientPhone','clientPlate','clientCar','payment'];
    const rows = filtered.map(b => [b.id, b.serviceTitle, b.date, b.time, b.clientName, b.clientPhone, b.clientPlate, b.clientCar, b.payment]);
    const esc = (v: any) => String(v ?? '').replace(/"/g,'""');
    // Используем точку с запятой для Excel в RU и добавляем BOM
    const csv = [headers.join(';'), ...rows.map(r => r.map(x => `"${esc(x)}"`).join(';'))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings_with_clients_${exportFrom || 'all'}_${exportTo || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Объединяем записи с данными клиентов
  const bookingsWithClients: BookingWithClient[] = bookings
    .map(booking => {
      const client = users.find(u => u.id === booking.userId);
      if (!client) return null;
      return {
        id: booking.id,
        serviceTitle: booking.serviceTitle,
        date: booking.date,
        time: booking.time,
        payment: booking.payment,
        clientName: client.name,
        clientPhone: client.phone,
        clientPlate: client.plate,
        clientCar: client.car,
      };
    })
    .filter((item): item is BookingWithClient => item !== null);

  const visibleBookings = bookingsWithClients.filter(b => {
    const d = new Date(b.date);
    const fromD = exportFrom ? new Date(exportFrom) : null;
    const toD = exportTo ? new Date(exportTo) : null;
    const matchesPeriod = (!fromD || d >= fromD) && (!toD || d <= toD);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = q === '' || [b.clientName, b.clientPhone, b.clientPlate, b.clientCar, b.serviceTitle]
      .map(v => String(v || '').toLowerCase())
      .some(v => v.includes(q));
    return matchesPeriod && matchesSearch;
  });

  const displayBookings = [...visibleBookings].sort((a, b) => {
    let av: string, bv: string;
    if (sortBy === 'createdAt') {
      // Для сортировки по дате используем дату записи
      av = a.date + ' ' + a.time;
      bv = b.date + ' ' + b.time;
    } else if (sortBy === 'name') {
      av = a.clientName.toLowerCase();
      bv = b.clientName.toLowerCase();
    } else if (sortBy === 'phone') {
      av = a.clientPhone.toLowerCase();
      bv = b.clientPhone.toLowerCase();
    } else if (sortBy === 'plate') {
      av = a.clientPlate.toLowerCase();
      bv = b.clientPlate.toLowerCase();
    } else if (sortBy === 'car') {
      av = a.clientCar.toLowerCase();
      bv = b.clientCar.toLowerCase();
    } else {
      av = String((a as any)[sortBy] ?? '').toLowerCase();
      bv = String((b as any)[sortBy] ?? '').toLowerCase();
    }
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredBookings = bookings.filter((b) => {
    const bDate = new Date(b.date);
    const fromD = exportFrom ? new Date(exportFrom) : null;
    const toD = exportTo ? new Date(exportTo) : null;
    return (!fromD || bDate >= fromD) && (!toD || bDate <= toD);
  });

  const exportBookingsCsv = () => {
    const headers = ['id','serviceId','serviceTitle','date','time','endTime','durationMinutes','payment','createdAt'];
    const rows = filteredBookings.map(b => [b.id, b.serviceId, b.serviceTitle, b.date, b.time, b.endTime ?? '', b.durationMinutes ?? '', b.payment, b.createdAt]);
    const esc = (v: any) => String(v ?? '').replace(/"/g,'""');
    const csv = [headers.join(';'), ...rows.map(r => r.map(x => `"${esc(x)}"`).join(';'))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings_${exportFrom || 'all'}_${exportTo || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAllZip = async () => {
    try {
      const res = await fetch('/api/export.zip', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to download zip');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `export_all_${exportFrom || 'all'}_${exportTo || 'all'}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('ZIP export failed', e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Обработка URL параметров для навигации
  useEffect(() => {
    const view = searchParams.get('view');
    const date = searchParams.get('date');
    const cal = searchParams.get('cal');

    // Обработка параметра view (calendar/list)
    if (view === 'calendar') {
      setActiveTab('calendar');
    } else if (view === 'list') {
      setActiveTab('users');
    }

    // Обработка параметра date (today)
    if (date === 'today') {
      const today = new Date().toISOString().split('T')[0];
      setSelectedDate(today);
      setExportFrom(today);
      setExportTo(today);
      setActiveTab('calendar'); // При выборе "Сегодня" показываем календарь
    }

    // Обработка параметра cal (day/week) - пока просто переключаем на календарь
    if (cal === 'day' || cal === 'week') {
      setActiveTab('calendar');
    }
  }, [searchParams]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Загружаем пользователей
      const usersResponse = await fetch('/api/users', { cache: 'no-store' });
      if (usersResponse.ok) {
        const usersJson = await usersResponse.json();
        const usersArr = Array.isArray(usersJson) ? usersJson : (usersJson.users ?? []);
        setUsers(usersArr);
      } else {
        setUsers([]);
      }

      // Загружаем записи
      const bookingsResponse = await fetch('/api/bookings', { cache: 'no-store' });
      if (bookingsResponse.ok) {
        const bookingsJson = await bookingsResponse.json();
        const bookingsArr = Array.isArray(bookingsJson) ? bookingsJson : (bookingsJson.bookings ?? []);
        setBookings(bookingsArr);
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      setUsers([]);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    // Показываем только дату без времени, чтобы убрать "03:00"
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatPayment = (payment: string) => {
    return payment === 'card' ? 'Карта' : payment === 'cash' ? 'Наличные' : 'QR (СБП)';
  };

  // Цены услуг для расчёта дохода
  const servicePrices: Record<string, number> = {
    'wash-basic': 700,
    'wash-premium': 1200,
    'interior-clean': 1500,
    'polish': 4500,
    'ceramic': 12000,
    'complex-wash': 2500,
  };

  // Метрики для выбранного дня в календаре
  const selectedDayIso = selectedDate;
  const selectedDayBookings = bookings.filter(b => b.date === selectedDayIso);
  const todayIso = new Date().toISOString().split('T')[0];
  const now = new Date();

  const dateCompare = (a: string, b: string) => {
    const da = new Date(a);
    const db = new Date(b);
    da.setHours(0,0,0,0);
    db.setHours(0,0,0,0);
    return da.getTime() - db.getTime();
  };

  const actualServedForSelected = (() => {
    const cmp = dateCompare(selectedDayIso, todayIso);
    if (cmp < 0) {
      return selectedDayBookings; // прошедший день — всё считаем фактом
    }
    if (cmp > 0) {
      return [] as Booking[]; // будущий день — факта нет
    }
    // выбранный день — сегодня
    return selectedDayBookings.filter(b => new Date(`${b.date}T${b.time}`) <= now);
  })();

  const sumRevenue = (arr: Booking[]) => arr.reduce((acc, b) => acc + (servicePrices[b.serviceId] ?? 0), 0);
  const revenueActual = sumRevenue(actualServedForSelected);
  const revenuePlanned = sumRevenue(selectedDayBookings);
  const formatCurrency = (n: number) => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Загрузка данных...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <FadeIn>
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Админская панель
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Управление клиентами и записями
            </p>
          </div>
        </FadeIn>

        {/* Табы */}
        <SlideIn direction="up" delay={0.1}>
          <div className="flex justify-center mb-8">
            <div className="flex rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg border border-white/20 dark:border-gray-700/50 p-1">
              <button
                onClick={() => setActiveTab('users')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                  activeTab === 'users'
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Клиенты ({users.length})
              </button>
              <button
                onClick={() => setActiveTab('calendar')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                  activeTab === 'calendar'
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Календарь записей
              </button>
            </div>
          </div>
        </SlideIn>

        {/* Контент табов */}
        {activeTab === 'users' && (
          <SlideIn direction="up" delay={0.2}>
            <div className="rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Записи клиентов
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Отфильтровано: {visibleBookings.length} из {bookingsWithClients.length}
                </p>
                <div className="mt-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white/70 dark:bg-gray-800/60 backdrop-blur p-3 flex flex-wrap items-center gap-2">
                  <span className="text-sm text-gray-700 dark:text-gray-300">Период:</span>
                  <input
                    type="date"
                    value={exportFrom}
                    onChange={(e) => setExportFrom(e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-xs bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">—</span>
                  <input
                    type="date"
                    value={exportTo}
                    onChange={(e) => setExportTo(e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-xs bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  />

                  <div className="flex gap-1 ml-2">
                    <button onClick={() => applyPreset('today')} className="px-2 py-1 text-xs rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200">Сегодня</button>
                    <button onClick={() => applyPreset('7')} className="px-2 py-1 text-xs rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200">7 дней</button>
                    <button onClick={() => applyPreset('30')} className="px-2 py-1 text-xs rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200">30 дней</button>
                    <button onClick={() => applyPreset('quarter')} className="px-2 py-1 text-xs rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200">Квартал</button>
                    <button onClick={() => applyPreset('year')} className="px-2 py-1 text-xs rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200">Год</button>
                    <button onClick={() => applyPreset('all')} className="px-2 py-1 text-xs rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200">Всё время</button>
                  </div>

                  <button onClick={resetFilters} className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 ml-1">Сбросить</button>

                  <div className="ml-0 sm:ml-auto w-full sm:w-auto flex flex-wrap items-center gap-2 justify-end">
                    <input
                      type="text"
                      placeholder="Поиск: имя, телефон, номер, авто"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full sm:w-64 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-xs bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    />
                    <button
                      onClick={exportClientsCsv}
                      className="w-full sm:w-auto whitespace-nowrap px-3 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs"
                    >
                      CSV записи клиентов
                    </button>
                    <button
                      onClick={exportBookingsCsv}
                      className="w-full sm:w-auto whitespace-nowrap px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
                    >
                      CSV записи
                    </button>
                    <button
                      onClick={exportAllZip}
                      className="w-full sm:w-auto whitespace-nowrap px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                    >
                      ZIP все данные
                    </button>
                  </div>
                </div>
              </div>

              {visibleBookings.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-gray-500 dark:text-gray-400">
                    Нет записей за выбранный период
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-700/50 sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer select-none" onClick={() => { setSortBy(prev => (prev === 'name' ? prev : 'name')); setSortDir(prev => (sortBy === 'name' ? (prev === 'asc' ? 'desc' : 'asc') : 'asc')); }}>
                          Клиент {sortBy === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer select-none" onClick={() => { setSortBy(prev => (prev === 'phone' ? prev : 'phone')); setSortDir(prev => (sortBy === 'phone' ? (prev === 'asc' ? 'desc' : 'asc') : 'asc')); }}>
                          Телефон {sortBy === 'phone' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer select-none" onClick={() => { setSortBy(prev => (prev === 'plate' ? prev : 'plate')); setSortDir(prev => (sortBy === 'plate' ? (prev === 'asc' ? 'desc' : 'asc') : 'asc')); }}>
                          Госномер {sortBy === 'plate' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                          Услуга
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer select-none" onClick={() => { setSortBy(prev => (prev === 'createdAt' ? prev : 'createdAt')); setSortDir(prev => (sortBy === 'createdAt' ? (prev === 'asc' ? 'desc' : 'asc') : 'desc')); }}>
                          Дата и время услуги {sortBy === 'createdAt' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {displayBookings.map((booking) => (
                        <tr key={booking.id} className="odd:bg-white even:bg-gray-50 dark:odd:bg-gray-800/50 dark:even:bg-gray-800/30 hover:bg-gray-100 dark:hover:bg-gray-700/40 transition-colors">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                            <div>
                              <div className="font-medium">{booking.clientName}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">{booking.clientCar}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {booking.clientPhone}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                              {booking.clientPlate}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            <div>
                              <div className="font-medium">{booking.serviceTitle}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                {booking.payment === 'card' && '💳'}
                                {booking.payment === 'cash' && '💵'}
                                {booking.payment === 'qr' && '📱'}
                                {booking.payment === 'card' ? 'Карта' : booking.payment === 'cash' ? 'Наличные' : 'QR-код'}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            <div>
                              <div className="font-medium">{formatDate(booking.date)}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">{booking.time}</div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </SlideIn>
        )}

        {activeTab === 'calendar' && (
          <SlideIn direction="up" delay={0.2}>
            <CalendarGrid
              bookings={bookings}
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              initialView="day"
            />
            
            {/* Статистика записей */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Обслужено сегодня (факт) */}
              <div className="rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg border border-white/20 dark:border-gray-700/50 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Обслужено сегодня
                </h3>
                <p className="text-3xl font-bold text-blue-500">
                  {actualServedForSelected.length}
                </p>
              </div>

              {/* Запланировано на сегодня */}
              <div className="rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg border border-white/20 dark:border-gray-700/50 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Запланировано сегодня
                </h3>
                <p className="text-3xl font-bold text-green-500">
                  {selectedDayBookings.length}
                </p>
              </div>

              {/* Доход: факт / план */}
              <div className="rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg border border-white/20 dark:border-gray-700/50 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Доход (факт / план)
                </h3>
                <p className="text-2xl font-bold text-yellow-500">
                  {formatCurrency(revenueActual)} / {formatCurrency(revenuePlanned)}
                </p>
              </div>

              {/* Разбивка оплаты за период (оставляем) */}
              <div className="rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg border border-white/20 dark:border-gray-700/50 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Оплата за период
                </h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Наличные:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {filteredBookings.filter(b => b.payment === 'cash').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Карта:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {filteredBookings.filter(b => b.payment === 'card').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">QR:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {filteredBookings.filter(b => b.payment === 'qr').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </SlideIn>
        )}
      </div>
    </div>
  );
}