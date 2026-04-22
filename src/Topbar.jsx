// 64px sticky top bar: breadcrumb · date stepper · search · bell · user menu.
function Topbar({ date, onDatePrev, onDateNext }) {
  return (
    <div style={{
      height: 64, flexShrink: 0, position: 'sticky', top: 0, zIndex: 10,
      borderBottom: '1px solid var(--border-secondary)',
      background: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 24px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
        <span style={{ color: 'var(--text-tertiary)' }}>Home</span>
        <Icon name="chevron-right" size={14} style={{ color: 'var(--text-quaternary)' }} />
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Sales</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Date stepper */}
        <div style={{
          display: 'flex', alignItems: 'center',
          border: '1px solid var(--border-primary)', borderRadius: 8,
          background: '#fff', boxShadow: 'var(--shadow-xs)',
          height: 36, overflow: 'hidden',
        }}>
          <button onClick={onDatePrev} style={{
            width: 32, height: '100%', border: 0, background: 'transparent', cursor: 'pointer',
            display: 'grid', placeItems: 'center',
            borderRight: '1px solid var(--border-secondary)',
          }}>
            <Icon name="chevron-left" size={16} style={{ color: 'var(--text-tertiary)' }} />
          </button>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px',
            fontSize: 13, fontWeight: 600, color: 'var(--text-primary)',
            fontVariantNumeric: 'tabular-nums',
          }}>
            <Icon name="calendar" size={14} style={{ color: 'var(--text-quaternary)' }} />
            {date}
          </div>
          <button onClick={onDateNext} style={{
            width: 32, height: '100%', border: 0, background: 'transparent', cursor: 'pointer',
            display: 'grid', placeItems: 'center',
            borderLeft: '1px solid var(--border-secondary)',
          }}>
            <Icon name="chevron-right" size={16} style={{ color: 'var(--text-tertiary)' }} />
          </button>
        </div>

        {/* Search */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '0 12px', height: 36, width: 260,
          border: '1px solid var(--border-primary)', borderRadius: 8,
          background: '#fff', boxShadow: 'var(--shadow-xs)',
        }}>
          <Icon name="search" size={15} style={{ color: 'var(--text-quaternary)' }} />
          <input placeholder="Search brands, SKUs…" style={{
            border: 0, outline: 0, flex: 1, background: 'transparent',
            fontFamily: 'inherit', fontSize: 13, color: 'var(--text-primary)',
          }} />
          <kbd style={{
            fontSize: 11, fontFamily: 'var(--font-mono)',
            padding: '2px 6px', border: '1px solid var(--border-secondary)',
            borderRadius: 4, color: 'var(--text-quaternary)', background: 'var(--gray-50)',
          }}>⌘K</kbd>
        </div>

        <IconBtn icon="bell" badge />
        <div style={{ width: 1, height: 24, background: 'var(--border-secondary)', margin: '0 2px' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9999,
            background: 'linear-gradient(135deg, var(--brand-500), var(--accent-500))',
            color: '#fff', display: 'grid', placeItems: 'center',
            fontWeight: 600, fontSize: 12,
          }}>RB</div>
          <Icon name="chevron-down" size={14} style={{ color: 'var(--text-quaternary)' }} />
        </div>
      </div>
    </div>
  );
}

function IconBtn({ icon, badge }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'relative', width: 36, height: 36,
        border: '1px solid var(--border-primary)', borderRadius: 8,
        background: hover ? 'var(--bg-primary-hover)' : '#fff',
        boxShadow: 'var(--shadow-xs)', cursor: 'pointer',
        display: 'grid', placeItems: 'center',
        transition: 'all 120ms var(--ease-out)',
      }}
    >
      <Icon name={icon} size={16} style={{ color: 'var(--text-tertiary)' }} />
      {badge && <span style={{
        position: 'absolute', top: 6, right: 7,
        width: 7, height: 7, borderRadius: 9999,
        background: 'var(--brand-500)',
        boxShadow: '0 0 0 2px #fff',
      }} />}
    </button>
  );
}

Object.assign(window, { Topbar });
