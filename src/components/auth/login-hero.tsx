"use client";

import { Card, CardBody, CardHeader } from "@/src/components/ui/card/card";

const KPI_ITEMS = [
  { label: "Users", value: "1,468", delta: "+12%", positive: true },
  { label: "Page Views", value: "22,209", delta: "+7%", positive: true },
  { label: "Bounce", value: "43%", delta: "-3%", positive: false },
  { label: "Visit", value: "12m 55s", delta: "+12%", positive: true },
] as const;

export default function LoginHero() {
  return (
    <aside className="relative hidden h-dvh items-center justify-center overflow-hidden lg:flex">
      <div className="absolute inset-0 bg-linear-to-br from-hero-from via-primary-600/95 to-hero-to" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.22)_1px,transparent_0)] [background-size:18px_18px]" />
      <div className="absolute inset-0 bg-[linear-gradient(130deg,rgba(255,255,255,0.2)_0%,rgba(255,255,255,0)_45%),linear-gradient(190deg,rgba(10,6,28,0)_55%,rgba(10,6,28,0.4)_100%)]" />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-9 px-10 text-white xl:px-14">
        <div className="group relative w-full max-w-xl perspective-[1400px]">
          <div className="absolute inset-x-7 -bottom-10 h-32 rounded-full bg-indigo-950/45 blur-2xl" aria-hidden="true" />
          <div
            className="absolute -inset-x-3 -inset-y-3 rounded-[30px] bg-white/30 opacity-70 blur-xl [transform:rotate(-8deg)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-2 top-8 -bottom-2.5 rounded-[20px] bg-[linear-gradient(180deg,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0.26)_55%,rgba(255,255,255,0)_100%)] opacity-95 blur-md [transform:translateY(16px)_rotate(-6.8deg)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-9 -bottom-4 h-28 rounded-[22px] bg-linear-to-b from-white/55 via-white/24 to-transparent opacity-90 blur-lg [transform:rotate(-6.8deg)]"
            aria-hidden="true"
          />

          <Card
            variant="elevated"
            bordered
            size="sm"
            className="relative overflow-hidden rounded-lg border-white/75 bg-white/95 text-slate-900 shadow-[0_42px_80px_-38px_rgba(15,7,48,0.95)] transition-transform duration-300 [transform:rotate(-6.8deg)] group-hover:[transform:translateY(-4px)_rotate(-6.1deg)]"
          >
            <CardHeader className="gap-3">
              <div className="grid grid-cols-4 gap-2">
                {KPI_ITEMS.map((item) => (
                  <div key={item.label} className="rounded-lg border border-slate-200/80 bg-white px-2 py-2 shadow-sm">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{item.label}</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">{item.value}</p>
                    <p className={item.positive ? "text-[10px] font-semibold text-emerald-600" : "text-[10px] font-semibold text-rose-600"}>
                      {item.delta}
                    </p>
                  </div>
                ))}
              </div>
            </CardHeader>

            <CardBody className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3">
              <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span>Last 14 days</span>
                <span>Sessions</span>
              </div>
              <svg viewBox="0 0 320 120" className="h-32 w-full" role="img" aria-label="Analytics trend preview">
                <defs>
                  <linearGradient id="login-hero-line-gradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#7E5BFF" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#7E5BFF" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                <path d="M0 18H320M0 46H320M0 74H320M0 102H320" stroke="#CBD5E1" strokeDasharray="4 5" strokeWidth="1" />
                <path
                  d="M8 90L34 76L60 84L86 50L112 58L138 70L164 42L190 61L216 52L242 36L268 66L294 60L312 72"
                  fill="none"
                  stroke="#7E5BFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 96L34 93L60 91L86 88L112 82L138 81L164 78L190 73L216 70L242 65L268 63L294 58L312 56"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 90L34 76L60 84L86 50L112 58L138 70L164 42L190 61L216 52L242 36L268 66L294 60L312 72L312 120L8 120Z"
                  fill="url(#login-hero-line-gradient)"
                  opacity="0.35"
                />
              </svg>
            </CardBody>
          </Card>
        </div>

        <h3 className="-mt-2 -rotate-6 text-center text-4xl max-w-107.5 font-semibold leading-[1.08] tracking-[-0.02em] text-white drop-shadow-[0_10px_22px_rgba(22,9,70,0.45)]">
          Simple, yet actionable
          <br />
          Web &amp; Product Analytics
        </h3>
      </div>
    </aside>
  );
}
