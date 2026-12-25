/** For example "৳1,25,000". */
export const formatMoney = (amount: number) => `৳${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
