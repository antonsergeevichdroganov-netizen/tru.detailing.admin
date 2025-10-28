'use client';

import { useEffect, useState } from 'react';
import { FadeIn, SlideIn, StaggerContainer, StaggerItem } from './animations';

interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  endTime?: string; // HH:mm
  durationMinutes?: number;
  payment: 'card' | 'cash' | 'qr';
  createdAt: string;
}

interface CalendarGridProps {
  bookings: Booking[];
  selectedDate: string;
  onDateChange: (date: string) => void;
  initialView?: 'day' | 'week';
}

export default function CalendarGrid({ bookings, selectedDate, onDateChange, initialView }: CalendarGridProps) {
  const [viewMode, setViewMode] = useState<'day' | 'week'>(initialView ?? 'day');

  useEffect(() => {
    if (initialView) {
      setViewMode(initialView);
    }
  }, [initialView]);

  // Генерируем временные слоты с 8:00 до 20:00 с интервалом 30 минут
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour < 20; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(timeStr);
      }
    }
    return slots;
  };

  // Генерируем даты для недельного вида
  const generateWeekDates = (baseDate: string) => {
    const date = new Date(baseDate);
    const startOfWeek = new Date(date);
    const dayOfWeek = date.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Понедельник как начало недели
    startOfWeek.setDate(date.getDate() + diff);

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startOfWeek);
      currentDate.setDate(startOfWeek.getDate() + i);
      weekDates.push(currentDate.toISOString().split('T')[0]);
    }
    return weekDates;
  };

  const timeSlots = generateTimeSlots();
  const todayIso = new Date().toISOString().split('T')[0];
  const currentDate = selectedDate || todayIso;
  const weekDates = generateWeekDates(currentDate);

  // Фильтруем записи по выбранной дате или неделе
  const filteredBookings = viewMode === 'day' 
    ? bookings.filter(b => b.date === currentDate)
    : bookings.filter(b => weekDates.includes(b.date));

  // Функция для получения записи в конкретном слоте
  const getBookingForSlot = (date: string, time: string) => {
    return filteredBookings.find(booking => {
      if (booking.date !== date) return false;
      
      const bookingStart = booking.time;
      const bookingEnd = booking.endTime || (() => {
        const start = new Date(`${booking.date}T${booking.time}`);
        const duration = booking.durationMinutes || 60;
        const end = new Date(start.getTime() + duration * 60000);
        return end.toTimeString().slice(0, 5);
      })();

      return time >= bookingStart && time < bookingEnd;
    });
  };

  // Функция для получения цвета услуги
  const getServiceColor = (serviceId: string) => {
    const colors = {
      'basic-wash': 'bg-blue-100 border-blue-300 text-blue-800',
      'premium-wash': 'bg-purple-100 border-purple-300 text-purple-800',
      'interior-cleaning': 'bg-green-100 border-green-300 text-green-800',
      'polishing': 'bg-yellow-100 border-yellow-300 text-yellow-800',
      'ceramic-coating': 'bg-red-100 border-red-300 text-red-800',
      'full-service': 'bg-indigo-100 border-indigo-300 text-indigo-800',
    };
    return colors[serviceId as keyof typeof colors] || 'bg-gray-100 border-gray-300 text-gray-800';
  };

  const formatPayment = (payment: string) => {
    return payment === 'card' ? 'Карта' : payment === 'cash' ? 'Наличные' : 'QR (СБП)';
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const date = new Date(currentDate);
    const days = viewMode === 'day' ? 1 : 7;
    date.setDate(date.getDate() + (direction === 'next' ? days : -days));
    onDateChange(date.toISOString().split('T')[0]);
  };

  const formatDateHeader = (date: string) => {
    const dateObj = new Date(date);
    const today = new Date().toDateString();
    const isToday = dateObj.toDateString() === today;
    
    return (
      <div className={`text-center p-2 ${isToday ? 'bg-blue-50 dark:bg-blue-900/20 rounded-lg' : ''}`}>
        <div className="text-sm font-medium text-gray-900 dark:text-white">
          {dateObj.toLocaleDateString('ru-RU', { weekday: 'short' })}
        </div>
        <div className={`text-lg font-bold ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>
          {dateObj.getDate()}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {dateObj.toLocaleDateString('ru-RU', { month: 'short' })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Заголовок и навигация */}
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Календарь записей
            </h2>
            <div className="flex rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden">
              <button
                onClick={() => setViewMode('day')}
                className={`px-3 py-1 text-sm font-medium transition-colors ${
                  viewMode === 'day'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
                }`}
              >
                День
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1 text-sm font-medium transition-colors ${
                  viewMode === 'week'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
                }`}
              >
                Неделя
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateDate('prev')}
              className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              ←
            </button>
            <input
              type="date"
              value={currentDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
            <button
              onClick={() => navigateDate('next')}
              className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              →
            </button>
          </div>
        </div>
      </FadeIn>

      {/* Календарная сетка */}
      <SlideIn direction="up" delay={0.1}>
        <div className="rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-full">
              {/* Заголовки дат */}
              <div className={`grid ${viewMode === 'day' ? 'grid-cols-2' : 'grid-cols-8'} border-b border-gray-200 dark:border-gray-700`}>
                <div className="p-3 bg-gray-50 dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Время
                </div>
                {viewMode === 'day' ? (
                  formatDateHeader(currentDate)
                ) : (
                  weekDates.map(date => (
                    <div key={date}>
                      {formatDateHeader(date)}
                    </div>
                  ))
                )}
              </div>

              {/* Временные слоты */}
              <div className="max-h-96 overflow-y-auto">
                {timeSlots.map(time => (
                  <div key={time} className={`grid ${viewMode === 'day' ? 'grid-cols-2' : 'grid-cols-8'} border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50/50 dark:hover:bg-gray-700/20`}>
                    <div className="p-3 text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-50/50 dark:bg-gray-800/50">
                      {time}
                    </div>
                    {viewMode === 'day' ? (
                      <div className="p-1 min-h-[60px] relative">
                        {(() => {
                          const booking = getBookingForSlot(currentDate, time);
                          if (!booking) return null;
                          
                          return (
                            <div className={`absolute inset-1 rounded-lg border-2 p-2 ${getServiceColor(booking.serviceId)}`}>
                              <div className="text-xs font-semibold truncate">
                                {booking.serviceTitle}
                              </div>
                              <div className="text-xs opacity-75 mt-1">
                                {booking.time} - {booking.endTime || (() => {
                                  const start = new Date(`${booking.date}T${booking.time}`);
                                  const duration = booking.durationMinutes || 60;
                                  const end = new Date(start.getTime() + duration * 60000);
                                  return end.toTimeString().slice(0, 5);
                                })()}
                              </div>
                              <div className="text-xs opacity-75">
                                {formatPayment(booking.payment)}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      weekDates.map(date => (
                        <div key={`${date}-${time}`} className="p-1 min-h-[50px] relative">
                          {(() => {
                            const booking = getBookingForSlot(date, time);
                            if (!booking) return null;
                            
                            return (
                              <div className={`absolute inset-1 rounded border ${getServiceColor(booking.serviceId)}`}>
                                <div className="text-xs font-semibold truncate p-1">
                                  {booking.serviceTitle}
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ))
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </SlideIn>

      {/* Легенда услуг */}
      <SlideIn direction="up" delay={0.2}>
        <div className="rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg border border-white/20 dark:border-gray-700/50 p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Легенда услуг:</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-blue-100 border border-blue-300"></div>
              <span className="text-gray-600 dark:text-gray-400">Базовая мойка</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-purple-100 border border-purple-300"></div>
              <span className="text-gray-600 dark:text-gray-400">Премиум мойка</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-green-100 border border-green-300"></div>
              <span className="text-gray-600 dark:text-gray-400">Чистка салона</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-yellow-100 border border-yellow-300"></div>
              <span className="text-gray-600 dark:text-gray-400">Полировка</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-red-100 border border-red-300"></div>
              <span className="text-gray-600 dark:text-gray-400">Керамика</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-indigo-100 border border-indigo-300"></div>
              <span className="text-gray-600 dark:text-gray-400">Комплексная</span>
            </div>
          </div>
        </div>
      </SlideIn>
    </div>
  );
}