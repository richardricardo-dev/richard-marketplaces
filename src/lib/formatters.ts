export const formatPrice = (price: number | string): string => {
  const numeric = typeof price === "string" ? parseFloat(price) : price;
  if (Number.isNaN(numeric)) return "$0";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: numeric % 1 === 0 ? 0 : 2,
  }).format(numeric);
};

export const formatRelativeTime = (dateString?: string): string => {
  if (!dateString) return "Listed just now";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Listed just now";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Listed just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `Listed ${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Listed ${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `Listed ${diffDays}d ago`;

  return `Listed on ${date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}`;
};
