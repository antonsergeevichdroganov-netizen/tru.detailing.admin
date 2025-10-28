'use client';

import { FadeIn, SlideIn, StaggerContainer, StaggerItem, ButtonHover } from "@/components/ui/animations";

const services = [
  { id: "wash-basic", title: "Мойка кузова — базовая", price: 700, duration: 30, description: "Внешняя мойка кузова с шампунем" },
  { id: "wash-premium", title: "Мойка кузова — премиум", price: 1200, duration: 45, description: "Мойка + воск + сушка" },
  { id: "interior-clean", title: "Уборка салона", price: 1500, duration: 60, description: "Пылесос + влажная уборка + химчистка" },
  { id: "polish", title: "Полировка кузова", price: 4500, duration: 120, description: "Восстановление блеска лакокрасочного покрытия" },
  { id: "ceramic", title: "Керамическое покрытие", price: 12000, duration: 180, description: "Долговременная защита кузова" },
];

export default function HomePage() {
  return (
    <main>
      {/* Герой секция */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <FadeIn>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl">
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                TruDetailing
              </span>
            </h1>
          </FadeIn>
          
          <FadeIn delay={0.2}>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
              Профессиональная автомойка и детейлинг в Москве. Качественный уход за вашим автомобилем с использованием премиальных материалов.
            </p>
          </FadeIn>

          <FadeIn delay={0.4}>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <ButtonHover>
                <a
                  href="/booking"
                  className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3 text-sm font-semibold text-white shadow-lg hover:shadow-xl transition-shadow duration-300"
                >
                  Записаться на услугу
                </a>
              </ButtonHover>
              <ButtonHover>
                <a
                  href="/services"
                  className="text-sm font-semibold leading-6 text-gray-900 dark:text-white hover:text-blue-600 transition-colors duration-300"
                >
                  Все услуги <span aria-hidden="true">→</span>
                </a>
              </ButtonHover>
            </div>
          </FadeIn>
        </div>

        {/* Декоративные элементы */}
        <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]">
          <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-blue-300 to-indigo-300 opacity-20 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" />
        </div>
      </section>

      {/* Популярные услуги */}
      <section className="py-16 px-6">
        <div className="mx-auto max-w-6xl">
          <SlideIn direction="up">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                Популярные услуги
              </h2>
              <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
                Выберите подходящий пакет услуг для вашего автомобиля
              </p>
            </div>
          </SlideIn>

          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <StaggerItem key={service.id}>
                <div className="group relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600" />
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {service.duration} мин
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      {service.title}
                    </h3>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                      {service.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {service.price.toLocaleString("ru-RU")} ₽
                      </span>
                      
                      <ButtonHover whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <a
                          href={`/booking?service=${service.id}`}
                          className="rounded-full bg-gray-900 dark:bg-white px-4 py-2 text-sm font-medium text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors duration-200"
                        >
                          Выбрать
                        </a>
                      </ButtonHover>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Преимущества */}
      <section className="bg-gray-50 dark:bg-gray-900 py-16 px-6">
        <div className="mx-auto max-w-6xl">
          <SlideIn direction="up">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                Почему выбирают нас
              </h2>
            </div>
          </SlideIn>

          <StaggerContainer className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Качество",
                description: "Используем только премиальные материалы и профессиональное оборудование",
                icon: "⭐"
              },
              {
                title: "Скорость",
                description: "Быстрое выполнение работ без потери качества",
                icon: "⚡"
              },
              {
                title: "Удобство",
                description: "Онлайн запись и гибкий график работы",
                icon: "📱"
              },
              {
                title: "Гарантия",
                description: "Гарантия качества на все виды услуг",
                icon: "🛡️"
              }
            ].map((feature, index) => (
              <StaggerItem key={index}>
                <div className="text-center group">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white dark:bg-gray-800 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                    <span className="text-2xl">{feature.icon}</span>
                  </div>
                  <h3 className="mt-6 text-lg font-semibold text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                    {feature.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* CTA секция */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 py-16 px-6">
        <div className="mx-auto max-w-4xl text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Готовы привести автомобиль в порядок?
            </h2>
          </FadeIn>
          
          <FadeIn delay={0.2}>
            <p className="mt-4 text-lg text-blue-100">
              Запишитесь на удобное время и получите профессиональный уход за вашим автомобилем
            </p>
          </FadeIn>

          <FadeIn delay={0.4}>
            <div className="mt-8">
              <ButtonHover>
                <a
                  href="/booking"
                  className="rounded-full bg-white px-8 py-3 text-sm font-semibold text-blue-600 shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all duration-300"
                >
                  Записаться сейчас
                </a>
              </ButtonHover>
            </div>
          </FadeIn>
        </div>
      </section>
    </main>
  );
}
