export function calculateGST(amount: bigint, projectType: 'RESIDENTIAL' | 'COMMERCIAL'): bigint {
  const rate = projectType === 'COMMERCIAL' ? 18 : 5;
  return BigInt(Math.round(Number(amount) * rate / 100));
}

export function calculateTDS(amount: bigint, type: 'RENT' | 'CONTRACTOR' | 'PROPERTY'): bigint {
  const rates = { RENT: 10, CONTRACTOR: 2, PROPERTY: 1 };
  return BigInt(Math.round(Number(amount) * rates[type] / 100));
}

export function calculateStampDuty(amount: bigint, stateRate = 4): bigint {
  return BigInt(Math.round(Number(amount) * stateRate / 100));
}
