'use client';

import { useState } from 'react';
import { FadeIn, SlideIn, StaggerContainer, StaggerItem, ButtonHover } from "@/components/ui/animations";

const services = [
  {
    id: "wash-basic",
    title: "Мойка кузова — базовая",
    price: 700,
    duration: 30,
    description: "Внешняя мойка кузова с шампунем",
    features: ["Мойка кузова", "Ополаскивание", "Сушка микрофиброй"],
    category: "Мойка"
  },
  {
    id: "wash-premium",
    title: "Мойка кузова — премиум",
    price: 1200,
    duration: 45,
    description: "Мойка + воск + сушка",
    features: ["Предварительная мойка", "Шампунь", "Воск", "Сушка", "Чернение резины"],
    category: "Мойка"
  },
  {
    id: "interior-clean",
    title: "Уборка салона",
    price: 1500,
    duration: 60,
    description: "Пылесос + влажная уборка + химчистка",
    features: ["Пылесос салона", "Влажная уборка", "Чистка пластика", "Обработка кожи"],
    category: "Салон"
  },
  {
    id: "polish",
    title: "Полировка кузова",
    price: 4500,
    duration: 120,
    description: "Восстановление блеска лакокрасочного покрытия",
    features: ["Подготовка поверхности", "Абразивная полировка", "Защитная полировка", "Финишная обработка"],
    category: "Детейлинг"
  },
  {
    id: "ceramic",
    title: "Керамическое покрытие",
    price: 12000,
    duration: 180,
    description: "Долговременная защита кузова",
    features: ["Подготовка кузова", "Обезжиривание", "Нанесение керамики", "Сушка в боксе"],
    category: "Детейлинг"
  },
  {
    id: "complex-wash",
    title: "Комплексная мойка",
    price: 2500,
    duration: 90,
    description: "Мойка кузова + уборка салона",
    features: ["Мойка кузова премиум", "Полная уборка салона", "Чернение резины", "Ароматизация"],
    category: "Комплекс"
  }
];

const categories = ["Все", "Мойка", "Салон", "Детейлинг", "Комплекс"];

export default function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = useState("Все");

  const filteredServices = selectedCategory === "Все" 
    ? services 
    : services.filter(service => service.category === selectedCategory);

  return (
    <main className="py-10">
      <div className="mx-auto max-w-6xl px-6">
        <FadeIn>
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
              Наши услуги
            </h1>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
              Полный спектр услуг по уходу за автомобилем
            </p>
          </div>
        </FadeIn>

        {/* Фильтр по категориям */}
        <SlideIn direction="up" delay={0.2}>
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {categories.map((category) => (
              <ButtonHover key={category}>
                <button
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {category}
                </button>
              </ButtonHover>
            ))}
          </div>
        </SlideIn>

        {/* Сетка услуг */}
        {filteredServices.length > 0 ? (
          <StaggerContainer key={selectedCategory} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service, index) => (
            <StaggerItem key={`${selectedCategory}-${service.id}`}>
              <div className="group relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                {/* Градиентный фон при ховере */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Категория бейдж */}
                <div className="absolute top-4 right-4 z-10">
                  <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                    {service.category}
                  </span>
                </div>

                <div className="relative p-6">
                  {/* Иконка услуги */}
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 group-hover:scale-110 transition-transform duration-300">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600" />
                  </div>

                  {/* Заголовок и описание */}
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">
                      {service.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {service.description}
                    </p>
                  </div>

                  {/* Особенности */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                      Что включено:
                    </h4>
                    <ul className="space-y-2">
                      {service.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mr-3 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Цена и время */}
                  <div className="flex items-center justify-between mb-6 p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                    <div>
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {service.price.toLocaleString("ru-RU")} ₽
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {service.duration} минут
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        от
                      </div>
                      <div className="text-lg font-semibold text-gray-900 dark:text-white">
                        {Math.round(service.price / service.duration)} ₽/мин
                      </div>
                    </div>
                  </div>

                  {/* Кнопка записи */}
                  <ButtonHover className="w-full">
                    <a
                      href={`/booking?service=${service.id}`}
                      className="block w-full text-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300"
                    >
                      Записаться на услугу
                    </a>
                  </ButtonHover>
                </div>
              </div>
            </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              Услуги в категории "{selectedCategory}" не найдены
            </p>
          </div>
        )}

        {/* Дополнительная информация */}
        <SlideIn direction="up" delay={0.4}>
          <div className="mt-16 text-center">
            <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Нужна консультация?
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Не знаете, какую услугу выбрать? Свяжитесь с нами, и мы поможем подобрать оптимальный вариант для вашего автомобиля.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <ButtonHover>
                  <a
                    href="tel:+79991234567"
                    className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors duration-300"
                  >
                    Позвонить: +7 (999) 123-45-67
                  </a>
                </ButtonHover>
                <ButtonHover>
                  <a
                    href="/booking"
                    className="rounded-full border border-blue-600 px-6 py-3 text-sm font-semibold text-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-300"
                  >
                    Записаться онлайн
                  </a>
                </ButtonHover>
              </div>
            </div>
          </div>
        </SlideIn>
      </div>
    </main>
  );
}