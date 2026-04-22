// Shell + Tweaks bridge + app state.
const { useState: useAState, useEffect: useAEffect } = React;

function TweaksPanel({ tweaks, setTweaks, onClose }) {
  const set = (k, v) => {
    setTweaks({ ...tweaks, [k]: v });
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { [k]: v } }, '*');
  };
  return (
    <div style={{
      position: 'fixed', right: 16, bottom: 16, zIndex: 50,
      width: 280,
      background: '#fff',
      border: '1px solid var(--border-secondary)',
      borderRadius: 12, boxShadow: 'var(--shadow-xl)',
      overflow: 'hidden',
      fontSize: 13,
    }}>
      <div style={{
        padding: '12px 14px', borderBottom: '1px solid var(--border-secondary)',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <Icon name="sliders-horizontal" size={14} style={{ color: 'var(--brand-600)' }} />
        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Tweaks</span>
        <button onClick={onClose} style={{ marginLeft: 'auto', border: 0, background: 'transparent', cursor: 'pointer', padding: 2 }}>
          <Icon name="x" size={14} style={{ color: 'var(--text-quaternary)' }} />
        </button>
      </div>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-quaternary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Day state</div>
          <div style={{ display: 'flex', gap: 4, background: 'var(--gray-50)', padding: 3, borderRadius: 7, border: '1px solid var(--border-secondary)' }}>
            {['open', 'locked'].map(v => (
              <button key={v} onClick={() => set('state', v)} style={{
                flex: 1, padding: '6px 10px', fontSize: 12, fontWeight: 500, textTransform: 'capitalize',
                borderRadius: 5, border: 0, cursor: 'pointer',
                background: tweaks.state === v ? '#fff' : 'transparent',
                color: tweaks.state === v ? 'var(--text-primary)' : 'var(--text-tertiary)',
                boxShadow: tweaks.state === v ? 'var(--shadow-xs)' : 'none',
                fontFamily: 'inherit',
              }}>{v}</button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-quaternary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Rows per page</div>
          <div style={{ display: 'flex', gap: 4, background: 'var(--gray-50)', padding: 3, borderRadius: 7, border: '1px solid var(--border-secondary)' }}>
            {[10, 15, 25].map(v => (
              <button key={v} onClick={() => set('rowsPerPage', v)} style={{
                flex: 1, padding: '6px 10px', fontSize: 12, fontWeight: 500,
                borderRadius: 5, border: 0, cursor: 'pointer',
                background: tweaks.rowsPerPage === v ? '#fff' : 'transparent',
                color: tweaks.rowsPerPage === v ? 'var(--text-primary)' : 'var(--text-tertiary)',
                boxShadow: tweaks.rowsPerPage === v ? 'var(--shadow-xs)' : 'none',
                fontFamily: 'inherit',
              }}>{v}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  // Auth gate — Supabase session check
  useAEffect(() => {
    let mounted = true;
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
      if (mounted && !session) window.location.href = 'Login.html';
    });
    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') window.location.href = 'Login.html';
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  const [route, setRoute] = useAState(() => {
    const hash = (window.location.hash || '').replace('#', '');
    return hash || localStorage.getItem('brr-route') || 'dashboard';
  });
  useAEffect(() => {
    localStorage.setItem('brr-route', route);
    window.location.hash = route;
  }, [route]);
  const [dateIndex, setDateIndex] = useAState(0);
  const [tweaks, setTweaks] = useAState(TWEAKS);
  const [tweaksOpen, setTweaksOpen] = useAState(false);

  // Edit mode bridge
  useAEffect(() => {
    const handler = (e) => {
      if (!e.data) return;
      if (e.data.type === '__activate_edit_mode') setTweaksOpen(true);
      if (e.data.type === '__deactivate_edit_mode') setTweaksOpen(false);
    };
    window.addEventListener('message', handler);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', handler);
  }, []);

  // Re-create lucide icons any time the DOM changes significantly.
  useAEffect(() => {
    if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.75 } });
  });

  const dates = ['20 Apr 2026', '19 Apr 2026', '18 Apr 2026', '17 Apr 2026'];
  const date = dates[Math.max(0, Math.min(dates.length - 1, dateIndex))];
  const MONTHS = {Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12'};
  const [d, m, y] = date.split(' ');
  const dateISO = `${y}-${MONTHS[m]}-${d.padStart(2, '0')}`;

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--gray-50)' }} data-screen-label="Sales · Daily reconciliation">
      <Sidebar route={route} onNavigate={setRoute} />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Topbar
          date={date}
          onDatePrev={() => setDateIndex(i => Math.min(dates.length - 1, i + 1))}
          onDateNext={() => setDateIndex(i => Math.max(0, i - 1))}
        />
        <div style={{ flex: 1, overflow: 'auto' }}>
          {route === 'sales' ? <SalesPage tweaks={tweaks} date={dateISO} /> :
           route === 'dashboard' ? <div style={{padding:24,maxWidth:1280,margin:'0 auto'}}><DashboardScreen /></div> : (
            <div style={{ padding: 48, textAlign: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: 9999, background: 'var(--brand-50)', display: 'grid', placeItems: 'center', margin: '0 auto' }}>
                <Icon name="construction" size={26} style={{ color: 'var(--brand-600)' }} />
              </div>
              <h3 style={{ marginTop: 14, fontSize: 18, fontWeight: 600 }}>Coming soon</h3>
              <p style={{ marginTop: 6, color: 'var(--text-tertiary)', maxWidth: 420, marginLeft: 'auto', marginRight: 'auto', fontSize: 14 }}>
                Try <b>Dashboard</b> or <b>Sales</b> from the left nav.
              </p>
            </div>
          )}
        </div>
      </main>
      {tweaksOpen && <TweaksPanel tweaks={tweaks} setTweaks={setTweaks} onClose={() => setTweaksOpen(false)} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
