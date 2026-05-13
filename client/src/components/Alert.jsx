export default function Alert({ type = "info", message }) {
  if (!message) return null;

  const styles = {
    info: "border-blue-200 bg-blue-50 text-blue-800",
    success: "border-pine-100 bg-pine-50 text-pine-800",
    error: "border-rose-200 bg-rose-50 text-rose-800"
  };

  return <div className={`rounded-md border px-4 py-3 text-sm ${styles[type]}`}>{message}</div>;
}
