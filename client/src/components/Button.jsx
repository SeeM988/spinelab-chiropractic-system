export default function Button({ children, variant = "primary", className = "", ...props }) {
  const variants = {
    primary: "bg-pine-700 text-white hover:bg-pine-900 focus:ring-pine-200",
    secondary: "bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50 focus:ring-slate-200",
    danger: "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-200",
    subtle: "bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-200"
  };

  return (
    <button
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
