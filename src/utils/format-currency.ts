export function formatINR(paise: number | bigint): string {
  const rupees = Number(paise) / 100;
  return '₹' + rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function formatINRDecimal(paise: number | bigint): string {
  const rupees = Number(paise) / 100;
  return '₹' + rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function toPaise(rupees: number): bigint {
  return BigInt(Math.round(rupees * 100));
}

export function formatCompactINR(paise: number | bigint): string {
  const rupees = Number(paise) / 100;
  if (rupees >= 10000000) return '₹' + (rupees / 10000000).toFixed(2) + ' Cr';
  if (rupees >= 100000) return '₹' + (rupees / 100000).toFixed(2) + ' L';
  if (rupees >= 1000) return '₹' + (rupees / 1000).toFixed(1) + ' K';
  return '₹' + rupees.toLocaleString('en-IN');
}
