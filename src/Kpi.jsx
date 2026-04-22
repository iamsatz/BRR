// KPI strip — 4 cards in one row.
function Kpi({ label, value, context, tone }) {
  const toneColor = {
    brand: 'var(--brand-600)',
    success: 'var(--success-600)',
    warning: 'var(--warning-600)',
    error: 'var(--error-600)',
  }[tone] || 'var(--text-primary)';
  return (
    <div style={{
      flex: 1, minWidth: 0,
      background: '#fff',
      border: '1px solid var(--border-secondary)',
      borderRadius: 8,
      boxShadow: 'var(--shadow-xs)',
      padding: '14px 16px',
      display: 'flex', flexDirection: 'column', gap: 4,
    }}>
      <div style={{
        fontSize: 12, fontWeight: 600,
        color: 'var(--text-quaternary)',
        textTransform: 'uppercase', letterSpacing: '0.05em',
      }}>{label}</div>
      <div style={{
        fontSize: 20, fontWeight: 700,
        color: toneColor,
        fontVariantNumeric: 'tabular-nums',
        letterSpacing: '-0.01em',
        lineHeight: 1.25,
      }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-tertiary)', fontVariantNumeric: 'tabular-nums' }}>{context}</div>
    </div>
  );
}

function KpiStrip({ salesValue, bottlesSold, openingIml, openingBeer, closingIml, closingBeer, openingValue, closingValue, breakageUnits, breakageValue }) {
  return (
    <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
      <Kpi
        label="Sales value"
        value={fmtINR(salesValue)}
        context={`${bottlesSold} bottles sold`}
        tone="brand"
      />
      <Kpi
        label="Opening"
        value={fmtINR(openingValue)}
        context={`IML ${openingIml} · Beer ${openingBeer}`}
      />
      <Kpi
        label="Closing"
        value={fmtINR(closingValue)}
        context={`IML ${closingIml} · Beer ${closingBeer}`}
      />
      <Kpi
        label="Breakage"
        value={`${breakageUnits} units`}
        context={fmtINR(breakageValue)}
        tone={breakageUnits > 0 ? 'warning' : undefined}
      />
    </div>
  );
}

Object.assign(window, { KpiStrip });
