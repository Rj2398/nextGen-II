export const formatDate = (isoDate) => {
  if (!isoDate) return '';

  const date = new Date(isoDate);

  if (isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
};
