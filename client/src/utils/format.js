export const statuses = ["pending", "approved", "rejected", "completed", "cancelled"];

export function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-MY", { dateStyle: "medium" }).format(new Date(value));
}

export function formatMoney(value) {
  return new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR" }).format(Number(value || 0));
}

export function statusClass(status) {
  const map = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    approved: "bg-pine-50 text-pine-700 ring-pine-100",
    rejected: "bg-rose-50 text-rose-700 ring-rose-200",
    completed: "bg-blue-50 text-blue-700 ring-blue-200",
    cancelled: "bg-slate-100 text-slate-600 ring-slate-200"
  };
  return map[status] || map.pending;
}
