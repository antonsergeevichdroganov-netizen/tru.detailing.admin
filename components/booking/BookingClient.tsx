'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { FadeIn, SlideIn, StaggerContainer, StaggerItem, ButtonHover } from "@/components/ui/animations";

const services = [
  { id: "wash-basic", title: "Мойка кузова — базовая", price: 700, duration: 30 },
  { id: "wash-premium", title: "Мойка кузова — премиум", price: 1200, duration: 45 },
  { id: "interior-clean", title: "Уборка салона", price: 1500, duration: 60 },
  { id: "polish", title: "Полировка кузова", price: 4500, duration: 120 },
  { id: "ceramic", title: "Керамическое покрытие", price: 12000, duration: 180 },
  { id: "complex-wash", title: "Комплексная мойка", price: 2500, duration: 90 }
];

const paymentMethods = [
  { id: 'card', title: 'Банковская карта', icon: '💳' },
  { id: 'cash', title: 'Наличные', icon: '💵' },
  { id: 'qr', title: 'QR-код (СБП)', icon: '📱' }
];

export default function BookingClient() {
  const searchParams = useSearchParams();
  const [selectedService, setSelectedService] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedPayment, setSelectedPayment] = useState('card');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  // добавлено: список записей на выбранную дату
  const [bookingsForDate, setBookingsForDate] = useState<any[]>([]);

  useEffect(() => {
    const serviceParam = searchParams.get('service');
    if (serviceParam) {
      setSelectedService(serviceParam);
    }
  }, [searchParams]);

  useEffect(() => {
    try {
      const flag = localStorage.getItem('registered');
      setIsRegistered(flag === 'true');
    } catch {
      setIsRegistered(false);
    }
  }, []);

  // загружаем записи на выбранную дату
  useEffect(() => {
    if (!selectedDate) { setBookingsForDate([]); return; }
    fetch('/api/bookings')
      .then((res) => res.json())
      .then((data) => {
        const list = (data.bookings ?? []).filter((b: any) => b.date === selectedDate);
        setBookingsForDate(list);
      })
      .catch(() => setBookingsForDate([]));
  }, [selectedDate]);

  // проверка доступности слота с учётом длительности выбранной услуги
  const isSlotAvailable = (time: string) => {
    if (!selectedService || !selectedDate) return false;
    const duration = services.find((s) => s.id === selectedService)?.duration ?? 60;
    const start = new Date(`${selectedDate}T${time}`);
    const end = new Date(start.getTime() + duration * 60000);
    return bookingsForDate.every((b) => {
      const bDur = b.durationMinutes ?? (services.find((s) => s.id === b.serviceId)?.duration ?? 60);
      const bStart = new Date(`${b.date}T${b.time}`);
      const bEnd = new Date(bStart.getTime() + bDur * 60000);
      return !(start < bEnd && end > bStart);
    });
  };

  const generateTimeSlots = () => {
    const slots = [] as string[];
    for (let hour = 9; hour <= 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 18) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    if (!selectedService || !selectedDate || !selectedTime) {
      setMessage('Пожалуйста, заполните все поля');
      setIsLoading(false);
      return;
    }

    const selectedDateTime = new Date(`${selectedDate}T${selectedTime}`);
    const now = new Date();
    if (selectedDateTime <= now) {
      setMessage('Выберите дату и время в будущем');
      setIsLoading(false);
      return;
    }

    // если слот недоступен, сразу покажем сообщение
    if (!isSlotAvailable(selectedTime)) {
      setMessage('Выбранный интервал недоступен, выберите другое время.');
      setIsLoading(false);
      return;
    }

    try {
      const service = services.find(s => s.id === selectedService);
      const userId = localStorage.getItem('userId') || undefined;
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: selectedService,
          serviceTitle: service?.title ?? selectedService,
          date: selectedDate,
          time: selectedTime,
          payment: selectedPayment,
          userId,
        }),
      });

      if (res.status === 409) {
        const data = await res.json();
        setMessage(`Пересечение с записью: ${data.conflict?.serviceTitle || ''} ${data.conflict?.start || ''}–${data.conflict?.end || ''}. Выберите другое время.`);
        setIsLoading(false);
        return;
      }

      if (!res.ok) {
        throw new Error('Failed to create booking');
      }

      const data = await res.json();
      setMessage(`Запись успешно создана! ${data.booking.serviceTitle} на ${selectedDate} в ${selectedTime}. Способ оплаты: ${paymentMethods.find(p => p.id === selectedPayment)?.title}`);

      setSelectedService('');
      setSelectedDate('');
      setSelectedTime('');
      setSelectedPayment('card');
      // обновим список, чтобы отразить новую запись при той же дате
      setBookingsForDate((prev) => [...prev, data.booking]);
    } catch (error) {
      setMessage('Произошла ошибка при создании записи. Попробуйте еще раз.');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedServiceData = services.find(s => s.id === selectedService);

  // Гейт: без регистрации нельзя записаться
  if (!isRegistered) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <FadeIn>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">Запись на услугу</h1>
          </FadeIn>
          <SlideIn direction="up" delay={0.1}>
            <div className="rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border border-white/20 dark:border-gray-700/50 p-8">
              <div className="text-gray-700 dark:text-gray-300">
                <p className="mb-4">Запись доступна только зарегистрированным клиентам.</p>
                <ButtonHover>
                  <a
                    href="/register"
                    className="inline-block rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300"
                  >
                    Перейти к регистрации
                  </a>
                </ButtonHover>
              </div>
            </div>
          </SlideIn>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-indigo-900/20 py-12">
      <div className="mx-auto max-w-2xl px-6">
        <FadeIn>
          <div className="text-center mb-8">
            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Запись на услугу
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              Выберите услугу, дату и время для записи
            </p>
          </div>
        </FadeIn>

        <SlideIn direction="up" delay={0.2}>
          <div className="rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border border-white/20 dark:border-gray-700/50 p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Выберите услугу
                </label>
                <StaggerContainer className="grid gap-3 sm:grid-cols-2">
                  {services.map((service) => (
                    <StaggerItem key={service.id}>
                      <ButtonHover>
                        <button
                          type="button"
                          onClick={() => setSelectedService(service.id)}
                          className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 ${
                            selectedService === service.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg'
                              : 'border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-400'
                          }`}
                        >
                          <div className="font-medium text-gray-900 dark:text-white">
                            {service.title}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                            {service.price.toLocaleString("ru-RU")} ₽ • {service.duration} мин
                          </div>
                        </button>
                      </ButtonHover>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              </div>

              {selectedServiceData && (
                <SlideIn direction="up" delay={0.1}>
                  <div className="p-6 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Выбранная услуга: {selectedServiceData.title}
                    </h3>
                    <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
                      <span>Стоимость: {selectedServiceData.price.toLocaleString("ru-RU")} ₽</span>
                      <span>Длительность: {selectedServiceData.duration} минут</span>
                    </div>
                  </div>
                </SlideIn>
              )}

              <div>
                <label htmlFor="date" className="block text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Выберите дату
                </label>
                <input
                  type="date"
                  id="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={minDate}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                  required
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Выберите время
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {timeSlots.map((time) => (
                    <ButtonHover key={time}>
                      <button
                        type="button"
                        onClick={() => setSelectedTime(time)}
                        disabled={!selectedService || !selectedDate || !isSlotAvailable(time)}
                        className={`p-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                          !selectedService || !selectedDate || !isSlotAvailable(time)
                            ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 opacity-50 cursor-not-allowed'
                            : selectedTime === time
                              ? 'bg-blue-600 text-white shadow-lg'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        {time}
                      </button>
                    </ButtonHover>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Способ оплаты
                </label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {paymentMethods.map((method) => (
                    <ButtonHover key={method.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedPayment(method.id)}
                        className={`p-4 rounded-xl border-2 text-center transition-all duration-300 ${
                          selectedPayment === method.id
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg'
                            : 'border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-400'
                        }`}
                      >
                        <div className="text-2xl mb-2">{method.icon}</div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {method.title}
                        </div>
                      </button>
                    </ButtonHover>
                  ))}
                </div>
              </div>

              {message && (
                <div className={`p-4 rounded-xl text-sm font-medium ${
                  message.includes('успешно') 
                    ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800' 
                    : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
                }`}>
                  {message}
                </div>
              )}

              <ButtonHover className="w-full">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-lg font-semibold text-white shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3" />
                      Создание записи...
                    </div>
                  ) : (
                    'Записаться на услугу'
                  )}
                </button>
              </ButtonHover>
            </form>
          </div>
        </SlideIn>

        <SlideIn direction="up" delay={0.4}>
          <div className="mt-8 rounded-2xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-white/20 dark:border-gray-700/50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 text-center">
              Важная информация
            </h3>
            <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
              <li className="flex items-start">
                <div className="w-2 h-2 rounded-full bg-blue-600 mr-3 mt-2 flex-shrink-0" />
                <span>Запись возможна минимум на следующий день</span>
              </li>
              <li className="flex items-start">
                <div className="w-2 h-2 rounded-full bg-blue-600 mr-3 mt-2 flex-shrink-0" />
                <span>При опоздании более чем на 15 минут запись может быть отменена</span>
              </li>
              <li className="flex items-start">
                <div className="w-2 h-2 rounded-full bg-blue-600 mr-3 mt-2 flex-shrink-0" />
                <span>Отмена записи возможна за 2 часа до начала услуги</span>
              </li>
              <li className="flex items-start">
                <div className="w-2 h-2 rounded-full bg-blue-600 mr-3 mt-2 flex-shrink-0" />
                <span>По всем вопросам звоните: +7 (999) 123-45-67</span>
              </li>
            </ul>
          </div>
        </SlideIn>
      </div>
    </main>
  );
}