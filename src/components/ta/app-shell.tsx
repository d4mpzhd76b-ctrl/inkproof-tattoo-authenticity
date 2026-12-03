import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, BookOpen, History, LayoutDashboard, Menu, ScanSearch, Settings, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { hydrateStore } from "@/lib/analysis-store";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Главная панель", icon: LayoutDashboard },
  { to: "/analysis/new", label: "Новый анализ", icon: ScanSearch },
  { to: "/history", label: "История проверок", icon: History },
  { to: "/methodology", label: "Методология", icon: BookOpen },
  { to: "/settings", label: "Настройки", icon: Settings },
] as const;

function titleFor(path: string): { title: string; crumbs: string[] } {
  if (path.startsWith("/reports/")) return { title: "Отчёт об анализе", crumbs: ["История проверок", "Отчёт"] };
  const n = NAV.find((x) => x.to === path);
  return { title: n?.label ?? "Tattoo Authenticity", crumbs: n && n.to !== "/" ? [n.label] : [] };
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-8 place-items-center border border-primary font-mono text-xs font-bold text-primary glow">TA</div>
      <div className="leading-tight">
        <div className="text-sm font-semibold tracking-tight">Tattoo Authenticity</div>
        <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Лаборатория подлинности</div>
      </div>
    </div>
  );
}

function NavList({ path, onNav }: { path: string; onNav?: () => void }) {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Основная навигация">
      {NAV.map((n) => {
        const active = n.to === "/" ? path === "/" : path.startsWith(n.to) || (n.to === "/history" && path.startsWith("/reports"));
        return (
          <Link key={n.to} to={n.to} onClick={onNav} className={cn("flex items-center gap-3 border-l-2 px-3 py-2 text-sm transition-colors", active ? "border-primary bg-sidebar-accent text-sidebar-accent-foreground" : "border-transparent text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground")}>
            <n.icon className="size-4" /> {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SideFooter() {
  return (
    <div className="space-y-3 border-t border-sidebar-border pt-4">
      <span className="inline-block border border-primary/50 px-2 py-0.5 font-mono text-[10px] tracking-widest text-primary">БЕТА · v0.1.0</span>
      <div className="flex items-center gap-2.5">
        <div className="grid size-8 place-items-center bg-muted font-mono text-xs">ГС</div>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm">Гость-эксперт</div>
          <div className="font-mono text-[10px] text-muted-foreground">Локальный сеанс</div>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const { title, crumbs } = titleFor(path);
  useEffect(() => {
    hydrateStore();
    const t = localStorage.getItem("ta.theme");
    if (t === "light") { document.documentElement.classList.remove("dark"); document.documentElement.classList.add("light"); }
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="no-print fixed inset-y-0 left-0 hidden w-60 flex-col justify-between border-r border-sidebar-border bg-sidebar p-4 lg:flex">
        <div className="space-y-8"><Logo /><NavList path={path} /></div>
        <SideFooter />
      </aside>
      {open && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <button aria-label="Закрыть меню" className="absolute inset-0 bg-background/80" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-64 flex-col justify-between border-r border-sidebar-border bg-sidebar p-4">
            <div className="space-y-8">
              <div className="flex items-center justify-between"><Logo /><button aria-label="Закрыть" onClick={() => setOpen(false)}><X className="size-5" /></button></div>
              <NavList path={path} onNav={() => setOpen(false)} />
            </div>
            <SideFooter />
          </aside>
        </div>
      )}
      <div className="lg:pl-60">
        <header className="no-print sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button className="lg:hidden" aria-label="Открыть меню" onClick={() => setOpen(true)}><Menu className="size-5" /></button>
            <div className="min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                <Link to="/" className="hover:text-primary">TA</Link>{crumbs.map((c) => <span key={c}> / {c}</span>)}
              </div>
              <div className="truncate text-sm font-semibold">{title}</div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground sm:flex"><span className="size-1.5 bg-warning" />Модуль анализа отключён · демо</span>
            <button aria-label="Уведомления" className="grid size-8 place-items-center border border-border hover:border-primary/60"><Bell className="size-4" /></button>
            <div className="grid size-8 place-items-center bg-muted font-mono text-xs" aria-label="Профиль пользователя">ГС</div>
          </div>
        </header>
        <main className="bg-grid min-h-[calc(100vh-3.5rem)] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
