export const currencySymbols: Record<string, string> = {
  BDT: '৳',
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
};

export const formatCurrency = (amount: number, currencyCode: string = 'BDT') => {
  const symbol = currencySymbols[currencyCode] || '$';
  const locale = currencyCode === 'BDT' ? 'en-BD' : 'en-US';
  
  return `${symbol}${amount.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

export const getCurrencySymbol = (currencyCode: string = 'BDT') => {
  return currencySymbols[currencyCode] || '$';
};
