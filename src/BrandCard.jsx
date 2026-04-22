// Brand-grouped collapsible cards for daily reconciliation.
const { useState: useBState } = React;

function BrandCard({ brand, locked, defaultOpen = true, onChange, onRowEdit, savedAgo }) {
  const [open, setOpen] = useBState(defaultOpen);
  const [rows, setRows] = useBState(brand.sizes.map(s => ({
    ...s,
    breakage: s.breakage || 0,
    edited: false,
  })));

  // Derived totals — breakage reduces sold count
  const totals = rows.reduce((acc, r) => {
    const closingBottles = r.clsCases * r.bpc + r.clsBtl;
    const sold = r.op - closingBottles - (r.breakage || 0);
    const saleValue = Math.max(0, sold) * r.mrp;
    acc.op += r.op;
    acc.closing += closingBottles;
    acc.sold += sold;
    acc.value += saleValue;
    return acc;
  }, { op: 0, closing: 0, sold: 0, value: 0 });

  React.useEffect(() => {
    onChange && onChange(brand.code, totals);
  }, [totals.op, totals.closing, totals.sold, totals.value]);

  const update = (i, key, raw) => {
    const v = raw === '' ? 0 : Math.max(0, parseInt(raw, 10) || 0);
    const updatedRow = { ...rows[i], [key]: v, edited: true };
    setRows(rows.map((r, idx) => idx === i ? updatedRow : r));
    if (onRowEdit) {
      onRowEdit(brand.code, rows[i].size, {
        cls_cases: key === 'clsCases' ? v : rows[i].clsCases,
        cls_btl:   key === 'clsBtl'   ? v : rows[i].clsBtl,
        breakage:  key === 'breakage'  ? v : (rows[i].breakage || 0),
      });
    }
  };

  return (
    <div style={{
      background: '#fff',
      border: '1px solid var(--border-secondary)',
      borderRadius: 8,
      boxShadow: 'var(--shadow-xs)',
      marginBottom: 10,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex', alignItems: 'center', gap: 14,
          padding: '12px 16px', cursor: 'pointer',
          background: open ? 'var(--gray-50)' : '#fff',
          borderBottom: open ? '1px solid var(--border-secondary)' : 'none',
          transition: 'background 120ms var(--ease-out)',
        }}
      >
        <Icon
          name="chevron-right"
          size={18}
          style={{
            color: 'var(--text-tertiary)',
            transform: open ? 'rotate(90deg)' : 'rotate(0)',
            transition: 'transform 180ms var(--ease-out)',
            flexShrink: 0,
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 12,
            fontWeight: 500, color: 'var(--accent-700)',
            background: 'var(--accent-50)',
            border: '1px solid var(--accent-100)',
            padding: '2px 8px', borderRadius: 4,
            flexShrink: 0,
          }}>{brand.code}</span>
          <span style={{
            fontSize: 14, fontWeight: 600, color: 'var(--text-primary)',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{brand.name}</span>
          <Badge tone={brand.category === 'Beer' ? 'warning' : 'brand'}>{brand.category}</Badge>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 13, color: 'var(--text-tertiary)', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
          <span>{brand.sizes.length} SKUs</span>
          <span>{mrpRange(brand.sizes)}</span>
          <span style={{ minWidth: 60, textAlign: 'right', color: 'var(--text-primary)', fontWeight: 600 }}>
            {totals.sold > 0 ? fmtINR(totals.value) : '—'}
          </span>
        </div>
      </div>

      {/* Body */}
      {open && (
        <div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#fff', borderBottom: '1px solid var(--border-tertiary)' }}>
                {[
                  { label: 'Size', w: 80 },
                  { label: 'OP Bal', w: 80, right: true },
                  { label: 'CLS Cases', w: 92, right: true },
                  { label: 'CLS Btl', w: 92, right: true },
                  { label: 'Sold', w: 80, right: true, muted: true },
                  { label: 'Sale value', w: 120, right: true, muted: true },
                  { label: 'Breakage', w: 92, right: true },
                  { label: '', w: 56 },
                ].map((h, i) => (
                  <th key={i} style={{
                    padding: '8px 14px',
                    fontSize: 11, fontWeight: 600,
                    color: 'var(--text-quaternary)',
                    textTransform: 'uppercase', letterSpacing: '0.05em',
                    textAlign: h.right ? 'right' : 'left',
                    width: h.w,
                    background: h.muted ? 'var(--gray-50)' : 'transparent',
                  }}>{h.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const closingBottles = r.clsCases * r.bpc + r.clsBtl;
                const sold = r.op - closingBottles - (r.breakage || 0);
                const value = Math.max(0, sold) * r.mrp;
                const overcount = sold < 0;
                return (
                  <tr key={r.size} style={{
                    borderBottom: i < rows.length - 1 ? '1px solid var(--border-tertiary)' : 'none',
                    background: overcount ? 'var(--error-25)' : '#fff',
                  }}>
                    <td style={{ padding: '10px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{r.size}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-quaternary)', fontVariantNumeric: 'tabular-nums' }}>
                          {fmtINR(r.mrp)} · {r.bpc}/case
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>
                      {r.op}
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                      <NumCell value={r.clsCases} onChange={e => update(i, 'clsCases', e.target.value)} readOnly={locked} width={68} />
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                      <NumCell value={r.clsBtl} onChange={e => update(i, 'clsBtl', e.target.value)} readOnly={locked} error={overcount} width={68} />
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', background: 'var(--gray-50)', fontVariantNumeric: 'tabular-nums', fontSize: 13, fontWeight: 600, color: overcount ? 'var(--error-700)' : 'var(--text-primary)' }}>
                      {sold}
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', background: 'var(--gray-50)', fontVariantNumeric: 'tabular-nums', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {sold > 0 ? fmtINR(value) : '₹0'}
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                      <NumCell value={r.breakage} onChange={e => update(i, 'breakage', e.target.value)} readOnly={locked} width={60} />
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                      <button style={{
                        width: 28, height: 28,
                        border: '1px solid var(--border-secondary)',
                        background: '#fff', borderRadius: 6,
                        display: 'inline-grid', placeItems: 'center',
                        cursor: 'pointer',
                      }}>
                        <Icon name="pencil" size={14} style={{ color: 'var(--text-tertiary)' }} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Footer stripe */}
          <div style={{
            padding: '10px 14px',
            background: 'var(--gray-50)',
            borderTop: '1px solid var(--border-tertiary)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            fontSize: 12, color: 'var(--text-tertiary)',
          }}>
            <div style={{ display: 'flex', gap: 16, fontVariantNumeric: 'tabular-nums' }}>
              <span>OP <b style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{totals.op}</b></span>
              <span>CLS <b style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{totals.closing}</b></span>
              <span style={{ color: totals.sold < 0 ? 'var(--error-700)' : 'var(--text-tertiary)' }}>
                Sold <b style={{ color: totals.sold < 0 ? 'var(--error-700)' : 'var(--text-primary)', fontWeight: 600 }}>{totals.sold}</b>
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {savedAgo != null && !locked && (
                <>
                  <Icon name="check" size={12} style={{ color: 'var(--success-600)' }} />
                  <span>Saved {savedAgo}s ago</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { BrandCard });
