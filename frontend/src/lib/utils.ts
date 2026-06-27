export const formatCurrency = (amount: number, currency: 'IDR' | 'USD' | 'EUR' = 'IDR'): string => {
  const locale = currency === 'IDR' ? 'id-ID' : currency === 'USD' ? 'en-US' : 'de-DE';
  const options: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  };

  // Custom symbol handling for clean look
  const formatted = new Intl.NumberFormat(locale, options).format(amount);
  return formatted;
};

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};
