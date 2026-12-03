import { useEffect, useMemo, useState } from 'react';
import { SimpleHeader } from '@/components/layout/SimpleHeader';
import { api } from '@/lib/api';
import type { Meal } from '@/types/mealSummary';

interface DailyCalories {
  date: Date;
  calories: number;
  mealCount: number;
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getLastSevenDays(): DailyCalories[] {
  const today = new Date();

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - 6 + index,
    );

    return { date, calories: 0, mealCount: 0 };
  });
}

export function ProgressPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMeals() {
      try {
        const response = await api.get<Meal[]>('/meals');
        setMeals(response.data);
      } catch {
        setError('Não foi possível carregar seus dados de progresso.');
      } finally {
        setLoading(false);
      }
    }

    void loadMeals();
  }, []);

  const dailyCalories = useMemo(() => {
    const days = getLastSevenDays();
    const daysByKey = new Map(
      days.map((day) => [getDateKey(day.date), day]),
    );

    meals.forEach((meal) => {
      const mealDate = new Date(meal.eatTime);
      const day = daysByKey.get(getDateKey(mealDate));

      if (day) {
        day.calories += meal.totals.calories;
        day.mealCount += 1;
      }
    });

    return days;
  }, [meals]);

  const daysWithMeals = dailyCalories.filter((day) => day.mealCount > 0).length;
  const maxCalories = Math.max(
    ...dailyCalories.map((day) => day.calories),
    1,
  );
  const formatCalories = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 0,
  });

  return (
    <main className="w-full max-w-[1200px] mx-auto">
      <SimpleHeader
        title="Progresso"
        subtitle="Calorias e consistência nos últimos 7 dias"
      />

      {loading ? (
        <p className="mt-6" role="status">Carregando progresso...</p>
      ) : error ? (
        <p className="mt-6 text-error" role="alert">{error}</p>
      ) : (
        <div className="grid gap-6 mt-6">
          <section className="card bg-base-100 shadow-sm">
            <div className="card-body">
              <h2 className="card-title">Calorias por dia</h2>
              <p className="text-sm text-base-content/60">
                Total de calorias das refeições registradas em cada dia.
              </p>

              <div
                className="grid grid-cols-7 gap-2 sm:gap-4 mt-4"
                role="img"
                aria-label="Gráfico de calorias consumidas nos últimos 7 dias"
              >
                {dailyCalories.map((day) => {
                  const height = (day.calories / maxCalories) * 100;
                  const dayLabel = day.date.toLocaleDateString('pt-BR', {
                    weekday: 'short',
                  });
                  const dateLabel = day.date.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                  });

                  return (
                    <div
                      key={getDateKey(day.date)}
                      className="flex flex-col items-center gap-2 min-w-0"
                      aria-label={`${dateLabel}: ${formatCalories.format(day.calories)} quilocalorias`}
                    >
                      <span className="text-xs text-center whitespace-nowrap">
                        {formatCalories.format(day.calories)}
                      </span>
                      <div className="flex items-end justify-center w-full h-40 rounded bg-base-200">
                        <div
                          className="w-2/3 max-w-12 rounded-t bg-primary transition-all"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span className="text-xs text-center capitalize">
                        {dayLabel}
                      </span>
                      <span className="text-xs text-base-content/60">
                        {dateLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-base-content/60 mt-1">Valores em kcal</p>
            </div>
          </section>

          <section className="card bg-base-100 shadow-sm">
            <div className="card-body">
              <h2 className="card-title">Consistência</h2>
              <p className="text-sm text-base-content/60">
                Dias com pelo menos uma refeição registrada nos últimos 7 dias.
              </p>
              <p className="text-3xl font-bold mt-2">
                {daysWithMeals} <span className="text-lg font-normal">/ 7 dias</span>
              </p>
              <progress
                className="progress progress-primary w-full"
                value={daysWithMeals}
                max={7}
                aria-label={`${daysWithMeals} de 7 dias com refeições registradas`}
              />
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
