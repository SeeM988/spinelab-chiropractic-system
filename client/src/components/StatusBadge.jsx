import { statusClass } from "../utils/format.js";

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ${statusClass(status)}`}>
      {status}
    </span>
  );
}
