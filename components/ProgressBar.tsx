export function ProgressBar({ current, total }: { current: number; total: number }) {
  const percent = Math.round((current / total) * 100);
  return (
    <div className="w-full" aria-label={`Question ${current} of ${total}`}>
      <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
        <span>Question {current} of {total}</span>
        <span>{percent}% complete</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-black/[0.08]">
        <div className="h-full rounded-full bg-moss transition-all duration-500" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
