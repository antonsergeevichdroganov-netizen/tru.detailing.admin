"use client";

import { useEffect, useState } from "react";

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<any>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (e: any) => {
      e.preventDefault();
      setDeferred(e);
      setReady(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Скрыть на админских экранах
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname.startsWith("/admin")) {
      setReady(false);
    }
  }, []);

  if (!ready || !deferred) return null;

  const clickInstall = async () => {
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice?.outcome !== "accepted") {
        // Пользователь отменил — оставляем кнопку, чтобы можно было попробовать снова
      } else {
        setReady(false);
        setDeferred(null);
      }
    } catch (err) {
      console.error("Install prompt error:", err);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        onClick={clickInstall}
        className="rounded-full bg-black text-white dark:bg-white dark:text-black shadow-lg px-4 py-2 text-sm"
        aria-label="Установить приложение"
      >
        Установить приложение
      </button>
    </div>
  );
}