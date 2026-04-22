// Shared primitives for the BRR Sales page. Mirrors the ERP kit primitives
// so that visuals read as one product.
const { useState: usePState } = React;

function Icon({ name, size = 20, className = '', style = {} }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (ref.current && window.lucide) {
      ref.current.innerHTML = '';
      const el = document.createElement('i');
      el.setAttribute('data-lucide', name);
      ref.current.appendChild(el);
      window.lucide.createIcons({ attrs: { width: size, height: size, 'stroke-width': 1.75 } });
    }
  }, [name, size]);
  return <span ref={ref} className={className} style={{ display: 'inline-flex', width: size, height: size, ...style }} />;
}

function Badge({ tone = 'gray', dot, children, style }) {
  const tones = {
    gray:    { bg: 'var(--gray-50)',    fg: 'var(--gray-700)',    bd: 'var(--gray-200)',    dot: 'var(--gray-500)' },
    brand:   { bg: 'var(--brand-50)',   fg: 'var(--brand-700)',   bd: 'var(--brand-200)',   dot: 'var(--brand-500)' },
    success: { bg: 'var(--success-50)', fg: 'var(--success-700)', bd: 'var(--success-200)', dot: 'var(--success-500)' },
    warning: { bg: 'var(--warning-50)', fg: 'var(--warning-700)', bd: 'var(--warning-200)', dot: 'var(--warning-500)' },
    error:   { bg: 'var(--error-50)',   fg: 'var(--error-700)',   bd: 'var(--error-200)',   dot: 'var(--error-500)' },
    accent:  { bg: 'var(--accent-50)',  fg: 'var(--accent-700)',  bd: 'var(--accent-200)',  dot: 'var(--accent-500)' },
  };
  const t = tones[tone] || tones.gray;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '2px 10px', borderRadius: 9999,
      fontSize: 12, fontWeight: 500, lineHeight: '18px',
      background: t.bg, color: t.fg, border: `1px solid ${t.bd}`,
      ...style,
    }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: 9999, background: t.dot }} />}
      {children}
    </span>
  );
}

function Button({ variant = 'primary', size = 'md', icon, iconAfter, children, onClick, disabled, style }) {
  const sizes = {
    sm: { p: '8px 12px', fs: 13, h: 34 },
    md: { p: '9px 14px', fs: 14, h: 38 },
    lg: { p: '12px 18px', fs: 16, h: 44 },
  };
  const variants = {
    primary:     { bg: 'var(--brand-500)', bgH: 'var(--brand-600)', fg: '#fff', bd: 'transparent', sh: 'var(--shadow-xs)' },
    secondary:   { bg: '#fff', bgH: 'var(--bg-primary-hover)', fg: 'var(--text-secondary)', bd: 'var(--border-primary)', sh: 'var(--shadow-xs)' },
    ghost:       { bg: 'transparent', bgH: 'var(--bg-primary-hover)', fg: 'var(--text-secondary)', bd: 'transparent', sh: 'none' },
    tertiary:    { bg: 'transparent', bgH: 'var(--bg-primary-hover)', fg: 'var(--text-secondary)', bd: 'transparent', sh: 'none' },
    destructive: { bg: 'var(--error-600)', bgH: 'var(--error-700)', fg: '#fff', bd: 'transparent', sh: 'var(--shadow-xs)' },
  };
  const s = sizes[size]; const v = variants[variant];
  const [hover, setHover] = usePState(false);
  const iconSize = size === 'sm' ? 16 : 18;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        padding: s.p, fontSize: s.fs, fontWeight: 600, lineHeight: 1,
        border: `1px solid ${v.bd}`, borderRadius: 8,
        background: disabled ? 'var(--bg-disabled)' : (hover ? v.bgH : v.bg),
        color: disabled ? 'var(--text-disabled)' : v.fg,
        boxShadow: disabled ? 'none' : v.sh,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 120ms var(--ease-out)',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
      {iconAfter && <Icon name={iconAfter} size={iconSize} />}
    </button>
  );
}

function Input({ icon, placeholder, value, onChange, suffix, style, inputStyle, ...rest }) {
  const [focus, setFocus] = usePState(false);
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '8px 12px',
      border: `1px solid ${focus ? 'var(--brand-500)' : 'var(--border-primary)'}`,
      borderRadius: 8, background: '#fff',
      boxShadow: focus ? 'var(--shadow-xs), var(--ring-brand-shadow-xs)' : 'var(--shadow-xs)',
      transition: 'all 120ms var(--ease-out)',
      ...style,
    }}>
      {icon && <Icon name={icon} size={16} style={{ color: 'var(--text-quaternary)' }} />}
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={{
          border: 0, outline: 0, flex: 1, background: 'transparent',
          fontFamily: 'inherit', fontSize: 14, color: 'var(--text-primary)', minWidth: 0,
          ...inputStyle,
        }}
        {...rest}
      />
      {suffix && <span style={{ fontSize: 13, color: 'var(--text-quaternary)' }}>{suffix}</span>}
    </div>
  );
}

// Tabular num cell input — 32px, bordered, right-aligned.
function NumCell({ value, onChange, error, readOnly, muted, width = 72 }) {
  const [focus, setFocus] = usePState(false);
  const border = error
    ? 'var(--error-500)'
    : (focus ? 'var(--brand-500)' : 'var(--border-secondary)');
  return (
    <input
      value={value}
      onChange={onChange}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      readOnly={readOnly}
      style={{
        width, height: 32, padding: '0 10px',
        border: `1px solid ${border}`,
        borderRadius: 6,
        background: readOnly ? 'var(--gray-50)' : '#fff',
        color: muted ? 'var(--text-tertiary)' : 'var(--text-primary)',
        fontFamily: 'inherit',
        fontSize: 13, fontWeight: readOnly ? 500 : 400,
        textAlign: 'right',
        outline: 0,
        fontVariantNumeric: 'tabular-nums',
        boxShadow: focus ? 'var(--ring-brand-shadow-xs)' : 'none',
        transition: 'all 120ms var(--ease-out)',
      }}
    />
  );
}

function Card({ children, style, padding = 24 }) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid var(--border-secondary)',
      borderRadius: 12,
      boxShadow: 'var(--shadow-xs)',
      padding,
      ...style,
    }}>{children}</div>
  );
}

function PageHeader({ title, supporting, actions }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 24, gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{title}</h1>
        {supporting && <p style={{ fontSize: 14, color: 'var(--text-tertiary)', margin: '4px 0 0' }}>{supporting}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 12 }}>{actions}</div>}
    </div>
  );
}

Object.assign(window, { Icon, Badge, Button, Input, NumCell, Card, PageHeader });
