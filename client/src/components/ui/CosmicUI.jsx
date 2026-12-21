export function OrbitalSpinner() {
  return (
    <div className="flex items-center gap-2.5 text-xs text-neutral-500">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-800 border-t-neutral-300" />
      <span>Verifying session</span>
    </div>
  );
}
