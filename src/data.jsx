// Flat SKU rows for Sales reconciliation — matches reference layout.
// Each row: sno, brandNo, brandName, size, qtyCs (bottles per case), opBal (bottles),
// newStkCs, newStkBtl, clsCases (editable), clsBtl (editable), mrp, breakage

const SKU_ROWS = [
  { brandNo: '0019', name: 'MCDOWELLS NO 1 LUXURY WHISKY', category: 'IML', size: '375 ml',  qtyCs: 24, opBal: 72,   newCs: 0, newBtl: 0, clsCs: 3,  clsBtl: 0,  mrp: 380, breakage: 0 },
  { brandNo: '0019', name: 'MCDOWELLS NO 1 LUXURY WHISKY', category: 'IML', size: '750 ml',  qtyCs: 12, opBal: 17,   newCs: 0, newBtl: 0, clsCs: 1,  clsBtl: 5,  mrp: 760, breakage: 0 },
  { brandNo: '0019', name: 'MCDOWELLS NO 1 LUXURY WHISKY', category: 'IML', size: '90 ml',   qtyCs: 96, opBal: 96,   newCs: 0, newBtl: 0, clsCs: 1,  clsBtl: 0,  mrp: 100, breakage: 0 },
  { brandNo: '0019', name: 'MCDOWELLS NO 1 LUXURY WHISKY', category: 'IML', size: '180 ml',  qtyCs: 48, opBal: 2103, newCs: 0, newBtl: 0, clsCs: 43, clsBtl: 39, mrp: 190, breakage: 0 },
  { brandNo: '0048', name: 'OLD MONK RUM VERY OLD VATTED',  category: 'IML', size: '180 ml',  qtyCs: 48, opBal: 0,    newCs: 0, newBtl: 0, clsCs: 0,  clsBtl: 0,  mrp: 190, breakage: 0 },
  { brandNo: '0110', name: 'OFFICER\u2019S CHOICE RESERVE WHISKY', category: 'IML', size: '375 ml', qtyCs: 24, opBal: 48,  newCs: 0, newBtl: 0, clsCs: 2,  clsBtl: 0,  mrp: 320, breakage: 0 },
  { brandNo: '0110', name: 'OFFICER\u2019S CHOICE RESERVE WHISKY', category: 'IML', size: '750 ml', qtyCs: 12, opBal: 9,   newCs: 0, newBtl: 0, clsCs: 0,  clsBtl: 9,  mrp: 640, breakage: 0 },
  { brandNo: '0110', name: 'OFFICER\u2019S CHOICE RESERVE WHISKY', category: 'IML', size: '180 ml', qtyCs: 48, opBal: 957, newCs: 0, newBtl: 0, clsCs: 19, clsBtl: 45, mrp: 160, breakage: 0 },
  { brandNo: '0110', name: 'OFFICER\u2019S CHOICE RESERVE WHISKY', category: 'IML', size: '90 ml',  qtyCs: 96, opBal: 1723,newCs: 0, newBtl: 0, clsCs: 17, clsBtl: 91, mrp: 80,  breakage: 0 },
  { brandNo: '0110', name: 'OFFICER\u2019S CHOICE RESERVE WHISKY', category: 'IML', size: '1000 ml',qtyCs: 9,  opBal: 0,   newCs: 0, newBtl: 0, clsCs: 0,  clsBtl: 0,  mrp: 830, breakage: 0 },
  { brandNo: '0287', name: 'ROYAL CHALLENGE AMERICAN PRIDE', category: 'IML', size: '180 ml', qtyCs: 48, opBal: 432, newCs: 0, newBtl: 0, clsCs: 8,  clsBtl: 12, mrp: 210, breakage: 0 },
  { brandNo: '0287', name: 'ROYAL CHALLENGE AMERICAN PRIDE', category: 'IML', size: '750 ml', qtyCs: 12, opBal: 36,  newCs: 0, newBtl: 0, clsCs: 1,  clsBtl: 0,  mrp: 820, breakage: 0 },
  { brandNo: 'KF01', name: 'KINGFISHER STRONG PREMIUM',    category: 'Beer', size: '650 ml', qtyCs: 12, opBal: 240, newCs: 5, newBtl: 0, clsCs: 12, clsBtl: 4,  mrp: 180, breakage: 0 },
  { brandNo: 'KF01', name: 'KINGFISHER STRONG PREMIUM',    category: 'Beer', size: '330 ml', qtyCs: 24, opBal: 576, newCs: 0, newBtl: 0, clsCs: 15, clsBtl: 12, mrp: 120, breakage: 0 },
  { brandNo: 'BDW',  name: 'BUDWEISER MAGNUM',             category: 'Beer', size: '650 ml', qtyCs: 12, opBal: 120, newCs: 0, newBtl: 0, clsCs: 6,  clsBtl: 0,  mrp: 220, breakage: 0 },
];

window.SKU_ROWS = SKU_ROWS;

window.fmtINR = (n) => {
  if (n == null || isNaN(n)) return '\u20B90';
  return '\u20B9' + Math.round(n).toLocaleString('en-IN');
};
window.fmtINR2 = (n) => {
  if (n == null || isNaN(n)) return '\u20B90.00';
  return '\u20B9' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
window.mrpRange = (sizes) => {
  const mrps = sizes.map(s => s.mrp);
  const mn = Math.min(...mrps), mx = Math.max(...mrps);
  return mn === mx ? fmtINR(mn) : `${fmtINR(mn)}–${fmtINR(mx)}`;
};
