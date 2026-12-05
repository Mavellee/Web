import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { LogoLockup } from "../../components/ui/Logo";
import { useAuth } from "../../lib/auth";

const POLL_MS = 20000;

function ordinal(n: number) {
  const r = n % 100;
  if (r >= 11 && r <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

/** Shown right after onboarding while the app hasn't opened yet. Polls and leaves the moment it does. */
export function Waitlist() {
  const { account, refresh, logout } = useAuth();
  const navigate = useNavigate();
  const checking = useRef(false);

  useEffect(() => {
    if (account?.launch.isLive) navigate("/app/discover", { replace: true });
  }, [account, navigate]);

  useEffect(() => {
    const check = async () => {
      if (checking.current) return;
      checking.current = true;
      await refresh();
      checking.current = false;
    };
    const t = setInterval(check, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && void check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const launch = account?.launch;
  const pct = launch ? Math.min(100, Math.round((launch.total / launch.target) * 100)) : 0;
  const onLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-dvh flex-col bg-parchment">
      <header className="container-page flex items-center justify-between py-6">
        <LogoLockup size="sm" />
        <Button variant="quiet" size="sm" onClick={onLogout} icon={<Icon name="logout" className="h-4 w-4" />}>
          Log out
        </Button>
      </header>

      <main id="main" className="container-page flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-lg animate-rise text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Icon name="spark" className="h-3.5 w-3.5" /> You're in
          </span>
          <h1 className="mt-5 text-4xl sm:text-5xl">
            {launch?.position ? `You're our ${ordinal(launch.position)} person.` : "Welcome to Mavelle."}
          </h1>
          <p className="mt-4 text-lg text-ink-soft">Mavelle opens to everyone once {launch?.target ?? 800} of us have joined. We'll let you in the moment it does — no need to do anything.</p>

          <div className="mt-10 rounded-3xl border hairline bg-surface/70 p-6 text-left">
            <div className="flex items-baseline justify-between text-sm font-semibold">
              <span className="text-ink">{launch?.total ?? 0} joined</span>
              <span className="text-ink-muted">{launch?.target ?? 800} to open</span>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Members joined toward launch">
              <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <p className="mt-6 text-sm text-ink-muted">Know someone who'd love this? Every person who joins gets us closer to opening.</p>
        </div>
      </main>
    </div>
  );
}
