export function Alert({ message, tone = "error" }: { message: string; tone?: "error" | "success" }) {
  if (!message) return null;
  const colors = tone === "error" ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800";
  return <p role="alert" className={`rounded-lg px-3 py-2 text-sm ${colors}`}>{message}</p>;
}
