// BRR ERP — Dashboard screen.
function KPI({ label, value, delta, tone = 'success' }) {
  return (
    <Card>
      <div style={{ fontSize: 14, color: 'var(--text-tertiary)', fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 30, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginTop: 8, lineHeight: 1.1 }}>{value}</div>
      <div style={{ marginTop: 12 }}><Badge tone={tone}>{delta}</Badge></div>
    </Card>
  );
}

function MiniBars({ data, colorVar = 'var(--brand-500)' }) {
  const max = Math.max(...data);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 120, marginTop: 12 }}>
      {data.map((v, i) => (
        <div key={i} style={{
          flex: 1,
          height: `${(v / max) * 100}%`,
          background: colorVar, opacity: i === data.length - 1 ? 1 : 0.7,
          borderRadius: 4,
        }} />
      ))}
    </div>
  );
}

function DashboardScreen() {
  const lowStock = [
    { name: 'Glenlivet 12 Year 1L', sku: 'GV-1000-012', stock: 8, reorder: 24 },
    { name: 'Jameson Irish 750ml', sku: 'JM-750-003', stock: 4, reorder: 18 },
    { name: 'Kingfisher Premium 650ml', sku: 'KF-650-PRM', stock: 0, reorder: 48 },
    { name: 'Bacardi Carta Blanca 1L', sku: 'BC-1000-001', stock: 6, reorder: 20 },
  ];
  const recentBills = [
    { id: 'B-2840', customer: 'Walk-in', items: 4, amount: '₹2,480', status: 'Paid', tone: 'success' },
    { id: 'B-2839', customer: 'Hotel Sadar', items: 12, amount: '₹14,320', status: 'Pending', tone: 'warning' },
    { id: 'B-2838', customer: 'Walk-in', items: 1, amount: '₹560', status: 'Paid', tone: 'success' },
    { id: 'B-2837', customer: 'R. Kumar', items: 3, amount: '₹4,100', status: 'Paid', tone: 'success' },
  ];
  return (
    <div>
      <PageHeader
        title="Good afternoon, Ramesh"
        supporting="Here's what's happening at Sadar branch today."
        actions={<>
          <Button variant="secondary" icon="download">Export</Button>
          <Button variant="primary" icon="plus">New bill</Button>
        </>}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 20 }}>
        <KPI label="Today's revenue" value="₹2,48,530" delta="▲ 12.4% vs yesterday" tone="success" />
        <KPI label="Bills posted" value="47" delta="▲ 5 vs yesterday" tone="success" />
        <KPI label="Low stock items" value="14" delta="▲ 2 this week" tone="warning" />
        <KPI label="Overdue invoices" value="3" delta="₹18,400 outstanding" tone="error" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <div>
              <h3>Revenue · last 14 days</h3>
              <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 2 }}>Daily totals across all categories</p>
            </div>
            <Button variant="secondary" size="sm" iconAfter="chevron-down">All categories</Button>
          </div>
          <MiniBars data={[32, 38, 28, 42, 36, 48, 44, 52, 40, 46, 58, 50, 54, 62]} />
        </Card>
        <Card>
          <h3>Top sellers today</h3>
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { n: 'Old Monk 750ml', qty: 28, rev: '₹15,680' },
              { n: 'Kingfisher Premium', qty: 22, rev: '₹3,960' },
              { n: 'Royal Stag 1L', qty: 18, rev: '₹14,400' },
              { n: 'Bira 91 IPA 650ml', qty: 14, rev: '₹2,240' },
            ].map(r => (
              <div key={r.n} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '6px 0', borderBottom: '1px solid var(--border-tertiary)' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{r.n}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{r.qty} units</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{r.rev}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <Card padding={0}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3>Low stock</h3>
              <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 2 }}>Items below reorder level</p>
            </div>
            <Button variant="tertiary" size="sm" iconAfter="arrow-right">View all</Button>
          </div>
          <div>
            {lowStock.map(r => (
              <div key={r.sku} style={{ padding: '12px 24px', borderBottom: '1px solid var(--border-tertiary)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{r.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>{r.sku}</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: r.stock === 0 ? 'var(--error-600)' : 'var(--warning-700)' }}>{r.stock} / {r.reorder}</div>
                <Button variant="secondary" size="sm">Reorder</Button>
              </div>
            ))}
          </div>
        </Card>
        <Card padding={0}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3>Recent bills</h3>
              <p style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 2 }}>Last 4 transactions</p>
            </div>
            <Button variant="tertiary" size="sm" iconAfter="arrow-right">Open POS</Button>
          </div>
          <div>
            {recentBills.map(r => (
              <div key={r.id} style={{ padding: '12px 24px', borderBottom: '1px solid var(--border-tertiary)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{r.id} · {r.customer}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{r.items} items</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{r.amount}</div>
                <Badge tone={r.tone} dot>{r.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

Object.assign(window, { DashboardScreen });
