export default function Loading() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-56 rounded-xl bg-soft" />
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]"><div className="h-48 rounded-[28px] bg-soft" /><div className="h-48 rounded-[28px] bg-soft" /></div>
      <div className="h-14 rounded-2xl bg-soft" /><div className="h-14 rounded-2xl bg-soft" /><div className="h-14 rounded-2xl bg-soft" />
    </div>
  );
}
