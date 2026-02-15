export function calculateEMI(principal: number, annualRate: number, tenureMonths: number) {
  const r = annualRate / 12 / 100;
  if (r === 0) return { emi: principal / tenureMonths, totalPayment: principal, totalInterest: 0 };
  const emi = (principal * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1);
  const totalPayment = emi * tenureMonths;
  const totalInterest = totalPayment - principal;
  return { emi: Math.round(emi), totalPayment: Math.round(totalPayment), totalInterest: Math.round(totalInterest) };
}

export function calculateSIP(monthlyInvestment: number, annualReturn: number, years: number) {
  const r = annualReturn / 12 / 100;
  const n = years * 12;
  const futureValue = monthlyInvestment * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  const totalInvested = monthlyInvestment * n;
  const wealthGained = futureValue - totalInvested;
  return { futureValue: Math.round(futureValue), totalInvested: Math.round(totalInvested), wealthGained: Math.round(wealthGained) };
}

export function calculateSWP(corpus: number, monthlyWithdrawal: number, annualReturn: number) {
  const r = annualReturn / 12 / 100;
  let balance = corpus;
  let months = 0;
  let totalWithdrawn = 0;
  while (balance > 0 && months < 600) {
    balance = balance * (1 + r) - monthlyWithdrawal;
    totalWithdrawn += monthlyWithdrawal;
    months++;
    if (balance < 0) break;
  }
  return { months, years: Math.round((months / 12) * 10) / 10, totalWithdrawn: Math.round(totalWithdrawn) };
}

export function calculateLumpSum(principal: number, annualReturn: number, years: number) {
  const futureValue = principal * Math.pow(1 + annualReturn / 100, years);
  const totalGain = futureValue - principal;
  return { futureValue: Math.round(futureValue), totalGain: Math.round(totalGain) };
}

export function calculateCreditCardInterest(balance: number, annualRate: number, monthlyPayment: number) {
  const r = annualRate / 12 / 100;
  let remaining = balance;
  let totalInterest = 0;
  let months = 0;
  while (remaining > 0 && months < 600) {
    const interest = remaining * r;
    totalInterest += interest;
    remaining = remaining + interest - monthlyPayment;
    months++;
    if (monthlyPayment <= remaining * r) {
      return { months: -1, totalInterest: -1, totalPaid: -1 };
    }
  }
  return { months, totalInterest: Math.round(totalInterest), totalPaid: Math.round(balance + totalInterest) };
}

export function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `${(amount / 100000).toFixed(2)} L`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}K`;
  return amount.toLocaleString("en-IN");
}

export function formatINR(amount: number): string {
  return "\u20B9" + amount.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}
