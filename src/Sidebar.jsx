// 240px fixed left sidebar for the Sales page.
const sbStyles = {
  root: {
    width: 240, height: '100%', flexShrink: 0,
    background: '#fff',
    borderRight: '1px solid var(--border-secondary)',
    display: 'flex', flexDirection: 'column',
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '16px 16px 14px',
  },
  brandBlock: { lineHeight: 1.15, minWidth: 0 },
  brandText: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em' },
  brandSub: { fontSize: 11, color: 'var(--text-quaternary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2, fontWeight: 500 },
  divider: { height: 1, background: 'var(--border-secondary)', margin: '0 12px' },
  nav: { display: 'flex', flexDirection: 'column', gap: 1, padding: 12, flex: 1, overflow: 'auto' },
  item: (active) => ({
    display: 'flex', alignItems: 'center', gap: 10,
    height: 40, padding: '0 10px', borderRadius: 6,
    fontSize: 14, fontWeight: 500,
    color: active ? 'var(--brand-700)' : 'var(--text-secondary)',
    background: active ? 'var(--brand-50)' : 'transparent',
    cursor: 'pointer',
    transition: 'all 120ms var(--ease-out)',
    position: 'relative',
  }),
  footer: {
    borderTop: '1px solid var(--border-secondary)',
    padding: '12px',
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  shopChip: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '8px 10px', borderRadius: 6,
    background: 'var(--gray-50)', border: '1px solid var(--border-secondary)',
    fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 500,
  },
  userRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '4px 2px' },
  avatar: {
    width: 32, height: 32, borderRadius: 9999,
    background: 'linear-gradient(135deg, var(--brand-500), var(--accent-500))',
    color: '#fff', display: 'grid', placeItems: 'center',
    fontWeight: 600, fontSize: 12, flexShrink: 0,
  },
};

function SbItem({ icon, label, active, onClick }) {
  const [hover, setHover] = React.useState(false);
  const style = { ...sbStyles.item(active) };
  if (hover && !active) style.background = 'var(--bg-primary-hover)';
  return (
    <div style={style}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
    >
      {active && <span style={{
        position: 'absolute', left: -12, top: 8, bottom: 8, width: 3,
        borderRadius: 9999, background: 'var(--brand-500)',
      }} />}
      <Icon name={icon} size={20} style={{ color: active ? 'var(--brand-600)' : 'var(--text-tertiary)', flexShrink: 0 }} />
      <span>{label}</span>
    </div>
  );
}

function Sidebar({ route, onNavigate }) {
  const items = [
    { id: 'dashboard', icon: 'layout-grid',      label: 'Home' },
    { id: 'sales',     icon: 'shopping-cart',    label: 'Sales' },
    { id: 'inventory', icon: 'file-text',        label: 'Inventory' },
    { id: 'stock',     icon: 'package',          label: 'Stock' },
    { id: 'expenses',  icon: 'receipt',          label: 'Expenses' },
    { id: 'reports',   icon: 'bar-chart-3',      label: 'Reports' },
    { id: 'credits',   icon: 'credit-card',      label: 'Credits' },
    { id: 'calendar',  icon: 'calendar',         label: 'Calendar' },
    { id: 'about',     icon: 'info',             label: 'About Us' },
    { id: 'contact',   icon: 'phone',            label: 'Contact Us' },
  ];
  return (
    <aside style={sbStyles.root}>
      <div style={sbStyles.brand}>
        <img src="assets/brr-logo-full.png" alt="BRR Liquor Soft" style={{ height: 36, width: 'auto', display: 'block' }} />
      </div>
      <div style={sbStyles.divider} />

      <nav style={sbStyles.nav}>
        {items.map(i => (
          <SbItem key={i.id} {...i} active={route === i.id} onClick={() => onNavigate(i.id)} />
        ))}
      </nav>

      <div style={sbStyles.footer}>
        <div style={sbStyles.shopChip}>
          <Icon name="store" size={14} style={{ color: 'var(--text-quaternary)' }} />
          <span>Shop #A-12 · Beeramguda</span>
        </div>
        <div style={sbStyles.userRow}>
          <div style={sbStyles.avatar}>RB</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Ramesh B.</div>
            <div style={{ fontSize: 11, color: 'var(--text-quaternary)' }}>Store manager</div>
          </div>
          <Icon name="log-out" size={16} style={{ color: 'var(--text-quaternary)', cursor: 'pointer' }}
            onClick={() => { localStorage.removeItem('brr-session'); window.location.href = 'Login.html'; }} />
        </div>
      </div>
    </aside>
  );
}

Object.assign(window, { Sidebar });
