export function BootScreen({ label }: { label: string }) {
  return (
    <div className="flex min-h-svh items-center justify-center px-4">
      <p className="font-mono text-sm tracking-[0.18em] text-cyan">{label}</p>
    </div>
  )
}
