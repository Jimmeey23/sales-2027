import React from 'react';
import PlannedOffers from './plan/PlannedOffers';
import { PublicBoardContext } from './plan/BoardSections';
import { AppContext } from '../App';
import '../styles/index.css';

/* /offers-board/<key>: the shared, read-only offers board. Opens without signing in; the data comes
   from the signed public endpoint and every editing control is hidden. */
const YEAR = 2027;

export default function PublicOffersBoard({ shareKey }: { shareKey: string }) {
  const [data, setData] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [toastMsg, setToastMsg] = React.useState<string | null>(null);
  React.useEffect(() => {
    fetch(`/api/public/offers-board?year=${YEAR}&key=${encodeURIComponent(shareKey)}`)
      .then(async r => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'This link could not be opened.');
        setData(j);
      })
      .catch(e => setError(String(e.message || e)));
    document.title = `${YEAR} Planned Offers · Physique 57`;
  }, [shareKey]);
  const toast = React.useCallback((m: string) => {
    setToastMsg(m);
    setTimeout(() => setToastMsg(null), 2600);
  }, []);
  const app: any = React.useMemo(
    () => ({
      boot: { studios: [], user: null },
      studioId: null,
      setStudioId: () => {},
      year: YEAR,
      setYear: () => {},
      toast,
      refreshBoot: async () => {},
      can: () => false,
      adminUnlocked: false,
      unlockAdmin: async () => false,
      lockAdmin: () => {},
      scenario: data?.breakdown?.scenario || 'standard',
      setScenario: () => {},
      dataVersion: 0,
    }),
    [toast, data],
  );
  return (
    <div className="ob">
      <header className="ob-top">
        <b>PHYSIQUE 57 · {YEAR} PLANNED OFFERS</b>
        <span>Shared view · read only</span>
      </header>
      <main className="ob-main">
        {error ? (
          <p className="po-empty">{error}</p>
        ) : !data ? (
          <p className="po-empty">Loading the {YEAR} plan…</p>
        ) : (
          <AppContext.Provider value={app}>
            <PublicBoardContext.Provider value={{ offers: data.offers, breakdown: data.breakdown, key: shareKey }}>
              <PlannedOffers themes={data.themes || {}} standalone />
            </PublicBoardContext.Provider>
          </AppContext.Provider>
        )}
      </main>
      {toastMsg && <div className="ob-toast">{toastMsg}</div>}
    </div>
  );
}
