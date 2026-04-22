// Sales page — brand-grouped collapsible cards with Supabase persistence.
const { useState: useSState, useEffect: useSEffect, useMemo: useSMemo, useRef: useSRef } = React;

const TWEAKS = /*EDITMODE-BEGIN*/{
  "state": "open",
  "rowsPerPage": 10,
  "accentOnKpi": true
}/*EDITMODE-END*/;

const SHOP_ID = 'A-12';

// Group flat SKU_ROWS into brand objects for BrandCard
function buildBrands(rows) {
  const order = [];
  const map = {};
  rows.forEach(r => {
    if (!map[r.brandNo]) {
      map[r.brandNo] = { code: r.brandNo, name: r.name, category: r.category, sizes: [] };
      order.push(r.brandNo);
    }
    map[r.brandNo].sizes.push({
      size: r.size, bpc: r.qtyCs, op: r.opBal,
      clsCases: r.clsCs, clsBtl: r.clsBtl,
      mrp: r.mrp, breakage: r.breakage || 0,
    });
  });
  return order.map(k => map[k]);
}

const INITIAL_BRANDS = buildBrands(SKU_ROWS);

function seedTotals(brand) {
  return brand.sizes.reduce((acc, s) => {
    const clsBtls = s.clsCases * s.bpc + s.clsBtl;
    const sold = Math.max(0, s.op - clsBtls - (s.breakage || 0));
    acc.op += s.op; acc.closing += clsBtls; acc.sold += sold;
    acc.value += sold * s.mrp; acc.category = brand.category;
    return acc;
  }, { op: 0, closing: 0, sold: 0, value: 0, category: brand.category });
}

function SalesKpi({ label, value, tone, tag }) {
  const toneColor = { brand: 'var(--brand-600)', success: 'var(--success-700)' }[tone] || 'var(--text-primary)';
  return (
    <div style={{
      flex: 1, minWidth: 0, background: '#fff',
      border: '1px solid var(--border-secondary)', borderRadius: 8,
      boxShadow: 'var(--shadow-xs)', padding: '14px 16px',
      display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-quaternary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      {tag && (
        <div style={{ display: 'flex', gap: 4 }}>
          {tag.split('|').map((t, i) => (
            <span key={i} style={{
              fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 3,
              background: t === 'IML' ? 'var(--accent-50)' : 'var(--warning-50)',
              color: t === 'IML' ? 'var(--accent-700)' : 'var(--warning-700)',
              border: `1px solid ${t === 'IML' ? 'var(--accent-100)' : 'var(--warning-100)'}`,
              textTransform: 'uppercase', letterSpacing: '0.04em',
            }}>{t}</span>
          ))}
        </div>
      )}
      <div style={{ fontSize: 22, fontWeight: 700, color: toneColor, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.01em', lineHeight: 1.2 }}>{value}</div>
    </div>
  );
}

function MiniKpi({ label, iml, beer }) {
  return (
    <div style={{
      flex: 1, minWidth: 0, background: '#fff',
      border: '1px solid var(--border-secondary)', borderRadius: 8,
      boxShadow: 'var(--shadow-xs)', padding: '12px 16px',
    }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-quaternary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'flex', gap: 14, fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
        <div><span style={{ color: 'var(--accent-700)', fontWeight: 600 }}>IML</span> <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{iml.toLocaleString('en-IN')}</span></div>
        <div style={{ width: 1, background: 'var(--border-secondary)' }} />
        <div><span style={{ color: 'var(--warning-700)', fontWeight: 600 }}>Beer</span> <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{beer.toLocaleString('en-IN')}</span></div>
      </div>
    </div>
  );
}

function SalesPage({ tweaks, date }) {
  const [brandsData, setBrandsData] = useSState(INITIAL_BRANDS);
  const [loadKey, setLoadKey] = useSState(0);
  const [dayLocked, setDayLocked] = useSState(false);
  const [loading, setLoading] = useSState(false);
  const [saveStatus, setSaveStatus] = useSState('idle'); // 'idle'|'saving'|'saved'|'error'
  const [query, setQuery] = useSState('');
  const [showInactive, setShowInactive] = useSState(false);
  const [savedAgo, setSavedAgo] = useSState(null);
  const savedTimer = useSRef(null);
  const debounceTimer = useSRef(null);
  // Track all current per-row editable values for save/submit
  const currentEdits = useSRef({});

  // Seed currentEdits whenever brandsData reloads
  useSEffect(() => {
    brandsData.forEach(b => {
      b.sizes.forEach(s => {
        currentEdits.current[`${b.code}||${s.size}`] = {
          cls_cases: s.clsCases, cls_btl: s.clsBtl, breakage: s.breakage || 0,
        };
      });
    });
  }, [loadKey]);

  // Load entries from Supabase when date changes
  useSEffect(() => {
    if (!date) return;
    setLoading(true);
    supabaseClient
      .from('sales_entries')
      .select('*')
      .eq('shop_id', SHOP_ID)
      .eq('date', date)
      .then(({ data, error }) => {
        if (error) { console.error('Load error:', error); setLoading(false); return; }
        if (data && data.length > 0) {
          const dbMap = {};
          data.forEach(e => { dbMap[`${e.brand_no}||${e.size}`] = e; });
          const isLocked = data.some(e => e.is_locked);
          const mergedRows = SKU_ROWS.map(r => {
            const e = dbMap[`${r.brandNo}||${r.size}`];
            return e ? { ...r, clsCs: e.cls_cases, clsBtl: e.cls_btl, breakage: e.breakage } : r;
          });
          setBrandsData(buildBrands(mergedRows));
          setDayLocked(isLocked);
        } else {
          setBrandsData(buildBrands(SKU_ROWS));
          setDayLocked(false);
        }
        setLoadKey(k => k + 1);
        setLoading(false);
      });
  }, [date]);

  // Reseed brandTotals when loadKey changes
  const [brandTotals, setBrandTotals] = useSState(() => {
    const t = {};
    INITIAL_BRANDS.forEach(b => { t[b.code] = seedTotals(b); });
    return t;
  });
  useSEffect(() => {
    const t = {};
    brandsData.forEach(b => { t[b.code] = seedTotals(b); });
    setBrandTotals(t);
  }, [loadKey]);

  const locked = dayLocked || tweaks.state === 'locked';

  const onBrandChange = (code, totals) => {
    setBrandTotals(prev => ({ ...prev, [code]: { ...totals, category: brandsData.find(b => b.code === code).category } }));
  };

  const onRowEdit = (brandCode, size, data) => {
    currentEdits.current[`${brandCode}||${size}`] = data;
    setSavedAgo(null);
    setSaveStatus('idle');
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => upsertRow(brandCode, size, data), 800);
  };

  const upsertRow = async (brandCode, size, data) => {
    setSaveStatus('saving');
    const { error } = await supabaseClient.from('sales_entries').upsert({
      shop_id: SHOP_ID, date, brand_no: brandCode, size,
      cls_cases: data.cls_cases, cls_btl: data.cls_btl,
      breakage: data.breakage, is_locked: false,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'shop_id,date,brand_no,size' });
    if (error) { console.error('Save error:', error); setSaveStatus('error'); return; }
    setSaveStatus('saved');
    setSavedAgo(0);
    if (savedTimer.current) clearInterval(savedTimer.current);
    savedTimer.current = setInterval(() => setSavedAgo(s => s + 1), 1000);
  };

  const saveAll = async () => {
    setSaveStatus('saving');
    const rows = Object.entries(currentEdits.current).map(([key, v]) => {
      const [brandNo, size] = key.split('||');
      return { shop_id: SHOP_ID, date, brand_no: brandNo, size, ...v, is_locked: false, updated_at: new Date().toISOString() };
    });
    const { error } = await supabaseClient.from('sales_entries').upsert(rows, { onConflict: 'shop_id,date,brand_no,size' });
    if (error) { console.error('Save error:', error); setSaveStatus('error'); return; }
    setSaveStatus('saved');
    setSavedAgo(0);
    if (savedTimer.current) clearInterval(savedTimer.current);
    savedTimer.current = setInterval(() => setSavedAgo(s => s + 1), 1000);
  };

  const submitSales = async () => {
    setSaveStatus('saving');
    const rows = Object.entries(currentEdits.current).map(([key, v]) => {
      const [brandNo, size] = key.split('||');
      return { shop_id: SHOP_ID, date, brand_no: brandNo, size, ...v, is_locked: true, updated_at: new Date().toISOString() };
    });
    const { error } = await supabaseClient.from('sales_entries').upsert(rows, { onConflict: 'shop_id,date,brand_no,size' });
    if (error) { console.error('Submit error:', error); setSaveStatus('error'); return; }
    setSaveStatus('saved');
    setDayLocked(true);
  };

  const requestUnlock = async () => {
    const { error } = await supabaseClient
      .from('sales_entries')
      .update({ is_locked: false })
      .eq('shop_id', SHOP_ID)
      .eq('date', date);
    if (!error) setDayLocked(false);
  };

  useSEffect(() => () => {
    if (savedTimer.current) clearInterval(savedTimer.current);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
  }, []);

  // KPI rollups
  const totals = useSMemo(() =>
    Object.entries(brandTotals).reduce((acc, [, t]) => {
      const iml = t.category === 'IML';
      acc.soldValue += t.value;
      if (iml) { acc.imlOp += t.op; acc.imlSold += t.sold; acc.imlCls += t.closing; }
      else      { acc.beerOp += t.op; acc.beerSold += t.sold; acc.beerCls += t.closing; }
      return acc;
    }, { soldValue: 0, imlOp: 0, imlSold: 0, imlCls: 0, beerOp: 0, beerSold: 0, beerCls: 0 })
  , [brandTotals]);

  const opValue = useSMemo(() =>
    INITIAL_BRANDS.reduce((sum, b) => sum + b.sizes.reduce((s2, sz) => s2 + sz.op * sz.mrp, 0), 0)
  , []);
  const clsValue = opValue - totals.soldValue;

  const filteredBrands = useSMemo(() => {
    if (!query) return brandsData;
    const q = query.toLowerCase();
    return brandsData.filter(b => b.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q));
  }, [query, brandsData]);

  const inactiveCount = filteredBrands.filter(b => b.sizes.every(s => s.op === 0)).length;
  const visibleBrands = showInactive
    ? filteredBrands
    : filteredBrands.filter(b => b.sizes.some(s => s.op > 0));

  const saveLabel = { saving: 'Saving…', saved: 'Saved', error: 'Save failed', idle: 'Save sales' }[saveStatus];

  return (
    <div style={{ padding: 20, maxWidth: 1280, margin: '0 auto' }}>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icon name="store" size={18} style={{ color: 'var(--brand-600)' }} />
          <h1 style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700, margin: 0, letterSpacing: '-0.01em' }}>Balaji Wines</h1>
          <span style={{ fontSize: 12, color: 'var(--text-quaternary)' }}>· Shop #A-12 · Beeramguda</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {loading && <span style={{ fontSize: 12, color: 'var(--text-quaternary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name="loader-2" size={14} style={{ animation: 'spin 1s linear infinite' }} /> Loading…
          </span>}
          {locked ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 8, background: 'var(--success-50)', border: '1px solid var(--success-200)', fontSize: 13, fontWeight: 600, color: 'var(--success-700)' }}>
              <Icon name="lock" size={13} /> Submitted &amp; Locked
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 8, background: 'var(--warning-50)', border: '1px solid var(--warning-200)', fontSize: 13, fontWeight: 600, color: 'var(--warning-700)' }}>
              <span style={{ width: 7, height: 7, borderRadius: 9999, background: 'var(--warning-500)' }} /> Open for edits
            </span>
          )}
        </div>
      </div>

      {/* KPI strip — value row */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
        <SalesKpi label="Opening balance value" value={fmtINR2(opValue)} />
        <SalesKpi label="New stock value" value={fmtINR2(0)} />
        <SalesKpi label="Sold stock value" value={fmtINR2(totals.soldValue)} tag="IML|Beer" tone="brand" />
        <SalesKpi label="Closing balance value" value={fmtINR2(clsValue)} />
      </div>

      {/* KPI strip — bottles row */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
        <MiniKpi label="Opening stock in bottles" iml={totals.imlOp} beer={totals.beerOp} />
        <MiniKpi label="New stock in bottles" iml={0} beer={0} />
        <MiniKpi label="Sold stock in bottles" iml={totals.imlSold} beer={totals.beerSold} />
        <MiniKpi label="Closing stock in bottles" iml={totals.imlCls} beer={totals.beerCls} />
      </div>

      {/* Bulk Excel bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', marginBottom: 10, background: '#fff', border: '1px solid var(--border-secondary)', borderRadius: 8, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em', paddingRight: 10, borderRight: '1px solid var(--border-secondary)', marginRight: 4 }}>
          Bulk sales update via Excel
        </div>
        <Button variant="secondary" size="sm" icon="download" disabled={locked}>Download template</Button>
        <Button variant="secondary" size="sm" icon="upload" disabled={locked}>Upload Excel</Button>
        <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-quaternary)' }}>
          <Icon name="info" size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Changes auto-save
        </div>
      </div>

      {/* Action bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', marginBottom: 16, background: '#fff', border: '1px solid var(--border-secondary)', borderRadius: 8, boxShadow: 'var(--shadow-xs)', flexWrap: 'wrap' }}>
        <div style={{ flex: '0 1 280px', minWidth: 200 }}>
          <Input icon="search" placeholder="Search by brand name or code"
            value={query} onChange={e => setQuery(e.target.value)}
            style={{ padding: '6px 10px', boxShadow: 'none', border: '1px solid var(--border-secondary)' }} />
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button variant="secondary" size="sm" icon="download">Export CSV</Button>
          {locked ? (
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 8, background: 'var(--success-50)', border: '1px solid var(--success-200)', fontSize: 12, fontWeight: 600, color: 'var(--success-700)' }}>
                <Icon name="check-circle-2" size={13} /> Sales already submitted
              </span>
              <Button variant="secondary" size="sm" icon="unlock" onClick={requestUnlock}>Request unlock</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="sm" icon="save" onClick={saveAll}
                style={saveStatus === 'saved' ? { color: 'var(--success-700)', borderColor: 'var(--success-300)' } : saveStatus === 'error' ? { color: 'var(--error-700)', borderColor: 'var(--error-300)' } : {}}>
                {saveLabel}
              </Button>
              <Button variant="primary" size="sm" icon="send" onClick={submitSales}>Submit sales</Button>
            </>
          )}
        </div>
      </div>

      {/* Brand cards */}
      {visibleBrands.map(brand => (
        <BrandCard
          key={`${brand.code}-${loadKey}`}
          brand={brand}
          locked={locked}
          defaultOpen={true}
          onChange={onBrandChange}
          onRowEdit={onRowEdit}
          savedAgo={savedAgo}
        />
      ))}

      {/* Show inactive toggle */}
      {inactiveCount > 0 && (
        <button
          onClick={() => setShowInactive(v => !v)}
          style={{ marginTop: 8, width: '100%', padding: '10px 16px', border: '1px dashed var(--border-primary)', borderRadius: 8, background: 'transparent', cursor: 'pointer', fontSize: 13, fontWeight: 500, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'inherit', transition: 'all 120ms var(--ease-out)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--gray-50)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)'; }}
        >
          <Icon name={showInactive ? 'eye-off' : 'eye'} size={15} />
          {showInactive ? `Hide inactive brands (${inactiveCount})` : `Show inactive brands (${inactiveCount})`}
        </button>
      )}

      {locked && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 8, background: 'var(--success-50)', border: '1px solid var(--success-300)', fontSize: 13, fontWeight: 600, color: 'var(--success-700)', boxShadow: 'var(--shadow-xs)' }}>
            <Icon name="check-circle-2" size={15} /> Sales Submitted &amp; Locked
          </span>
        </div>
      )}

      <div style={{ height: 24 }} />
    </div>
  );
}

Object.assign(window, { SalesPage, TWEAKS });
