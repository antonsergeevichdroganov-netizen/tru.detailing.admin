'use client';

import { useState } from 'react';
import { FadeIn, SlideIn, ButtonHover } from "@/components/ui/animations";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    plate: '',
    car: ''
  });
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [consent, setConsent] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };


  const normalizePlate = (plate: string) => plate.replace(/\s|-/g, '').toUpperCase();
  const validatePlate = (plate: string) => {
    const p = normalizePlate(plate);
    const plateRegex = /^[А-ЯA-Z]{1}\d{3}[А-ЯA-Z]{2}\d{2,3}$/;
    return plateRegex.test(p);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    // Валидация
    if (!formData.name || !formData.phone || !formData.plate || !formData.car) {
      setMessage('Пожалуйста, заполните все поля');
      setIsLoading(false);
      return;
    }


    if (!validatePlate(formData.plate)) {
      setMessage('Введите корректный гос номер, например A123BC77');
      setIsLoading(false);
      return;
    }

    // Обязательное согласие с политикой
    if (!consent) {
      setMessage('Для регистрации необходимо согласие с Политикой конфиденциальности');
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          plate: normalizePlate(formData.plate),
          car: formData.car.trim(),
          consent: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage(data?.error ? String(data.error) : 'Ошибка регистрации. Попробуйте позже.');
        setIsLoading(false);
        return;
      }

      try {
        localStorage.setItem('registered', 'true');
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('consent', 'true');
      } catch {}

      setMessage('Регистрация прошла успешно! Теперь вы можете записаться на услугу.');
      setFormData({ name: '', phone: '', plate: '', car: '' });
      setConsent(false);
    } catch (error) {
      setMessage('Произошла ошибка при регистрации. Попробуйте еще раз.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-indigo-900/20 py-12">
      <div className="mx-auto max-w-md px-6">
        <FadeIn>
          <div className="text-center mb-8">
            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Регистрация
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              Создайте аккаунт для записи на услуги
            </p>
          </div>
        </FadeIn>

        <SlideIn direction="up" delay={0.2}>
          <div className="rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border border-white/20 dark:border-gray-700/50 p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Имя */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Полное имя
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                  placeholder="Введите ваше имя"
                  required
                />
              </div>

              {/* Телефон */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Номер телефона
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                  placeholder="Введите номер телефона (любой формат)"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="plate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Гос номер автомобиля
                </label>
                <input
                  type="text"
                  id="plate"
                  name="plate"
                  value={formData.plate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                  placeholder="A123BC77"
                  required
                />
              </div>

              {/* Автомобиль */}
              <div>
                <label htmlFor="car" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Автомобиль
                </label>
                <input
                  type="text"
                  id="car"
                  name="car"
                  value={formData.car}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                  placeholder="BMW X5, Mercedes C-Class..."
                  required
                />
              </div>

              {/* Согласие с политикой */}
              <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                <input
                  id="consent"
                  name="consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="consent" className="text-sm text-gray-700 dark:text-gray-300">
                  Я ознакомлен(а) и соглашаюсь с{' '}
                  <a href="/privacy" target="_blank" className="text-blue-600 hover:underline">
                    Политикой конфиденциальности
                  </a>
                  {' '}и даю согласие на обработку персональных данных согласно 152‑ФЗ.
                </label>
              </div>

              {/* Сообщение */}
              {message && (
                <div className={`p-4 rounded-xl text-sm font-medium ${
                  message.includes('успешно') 
                    ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800' 
                    : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
                }`}>
                  {message}
                </div>
              )}

              {/* Кнопка отправки */}
              <ButtonHover className="w-full">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      Регистрация...
                    </div>
                  ) : (
                    'Зарегистрироваться'
                  )}
                </button>
              </ButtonHover>
            </form>

            {/* Дополнительные ссылки */}
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Уже есть аккаунт?{' '}
                <a href="/account" className="font-medium text-blue-600 hover:text-blue-500 transition-colors duration-300">
                  Войти в личный кабинет
                </a>
              </p>
            </div>
          </div>
        </SlideIn>

        {/* Преимущества регистрации */}
        <SlideIn direction="up" delay={0.4}>
          <div className="mt-8 rounded-2xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-white/20 dark:border-gray-700/50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 text-center">
              Преимущества регистрации
            </h3>
            <ul className="space-y-3">
              {[
                'Быстрая запись на услуги',
                'История всех ваших визитов',
                'Персональные скидки и акции',
                'Напоминания о записях'
              ].map((benefit, index) => (
                <li key={index} className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                  <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 mr-3 flex-shrink-0" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </SlideIn>
      </div>
    </main>
  );
}