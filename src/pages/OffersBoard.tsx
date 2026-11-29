import React from 'react';
import PlannedOffers from './plan/PlannedOffers';
import { usePlanData } from './plan/usePlanData';
import { useApp } from '../App';

/* Planned offers on their own page: no sidebar or tabs, so it can be shared as a direct link
   (/offers-board#table, #calendar, #types, #locations, #suggestions). Sign-in still applies. */
export default function OffersBoard() {
  const { year } = useApp();
  const { data } = usePlanData();
  const themes = React.useMemo(
    () => Object.fromEntries((data?.months || []).map((m: any) => [m.month, m.theme])),
    [data],
  );
  React.useEffect(() => {
    const t = document.title;
    document.title = `${year} Planned Offers · Physique 57`;
    return () => {
      document.title = t;
    };
  }, [year]);
  return (
    <div className="ob">
      <header className="ob-top">
        <b>PHYSIQUE 57 · {year} PLANNED OFFERS</b>
        <span>Shared view</span>
      </header>
      <main className="ob-main">
        <PlannedOffers themes={themes} standalone />
      </main>
    </div>
  );
}
