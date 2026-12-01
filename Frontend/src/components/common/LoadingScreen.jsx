export default function LoadingScreen({
  message = "Getting things ready...",
  fullScreen = true,
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={
        fullScreen
          ? "fixed inset-0 z-[100] grid min-h-svh place-items-center bg-background px-6"
          : "grid min-h-[50vh] w-full place-items-center px-6"
      }
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-5 grid size-14 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/20">
          <span className="text-2xl font-black text-primary">R</span>
          <span
            aria-hidden="true"
            className="absolute -inset-1 animate-spin rounded-[1.15rem] border-2 border-transparent border-t-primary/80"
          />
        </div>
        <p className="text-base font-semibold text-foreground">Raven</p>
        <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}
