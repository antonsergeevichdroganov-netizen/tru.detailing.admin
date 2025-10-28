'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FadeIn, SlideIn, ButtonHover } from "@/components/ui/animations";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', phone: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const normalizePhone = (p: string) => p.replace(/\D/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (!form.name.trim() || !form.phone.trim()) {
      setMessage('Введите имя и номер телефона');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/users', { cache: 'no-store' });
      const data = await res.json();
      const users: any[] = Array.isArray(data) ? data : (data.users ?? []);

      const targetPhone = normalizePhone(form.phone);
      const targetName = form.name.trim().toLowerCase();

      const user = users.find(u => normalizePhone(String(u.phone ?? '')) === targetPhone && String(u.name ?? '').trim().toLowerCase() === targetName);

      if (!user) {
        setMessage('Пользователь не найден. Зарегистрируйтесь, пожалуйста.');
        return;
      }

      try {
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('registered', 'true');
      } catch {}

      router.push('/account');
    } catch (error) {
      setMessage('Ошибка входа. Попробуйте еще раз.');
    } finally {
      setLoading(false);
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
              Войти в профиль
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              Введите имя и телефон для входа
            </p>
          </div>
        </FadeIn>

        <SlideIn direction="up" delay={0.2}>
          <div className="rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border border-white/20 dark:border-gray-700/50 p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Имя
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                  placeholder="Введите ваше имя"
                  required
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Телефон
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                  placeholder="Введите номер телефона"
                  required
                />
              </div>

              {message && (
                <div className={`p-4 rounded-xl text-sm font-medium ${
                  message.includes('не найден') 
                    ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-800' 
                    : message.includes('Ошибка')
                      ? 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
                      : 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800'
                }`}>
                  {message}
                </div>
              )}

              <ButtonHover className="w-full">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      Вход...
                    </div>
                  ) : (
                    'Войти'
                  )}
                </button>
              </ButtonHover>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Нет аккаунта?{' '}
                <a href="/register" className="font-medium text-blue-600 hover:text-blue-500 transition-colors duration-300">
                  Зарегистрироваться
                </a>
              </p>
            </div>
          </div>
        </SlideIn>
      </div>
    </main>
  );
}