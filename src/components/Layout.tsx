import { Link, NavLink, Outlet } from "react-router";
import { levelOf, XP_PER_LEVEL, xpIntoLevel } from "../progress/rules";
import { useProgress } from "../progress/store";
import { SettingsIcon } from "./icons";
import { LetterTile, Ring } from "./ui";

/** The three pillars of TEE. */
export const PILLARS = [
  { to: "/tools", letter: "T", word: "Technology", feature: "Tools" },
  { to: "/learn", letter: "E", word: "Education", feature: "Learn about AI" },
  { to: "/explore", letter: "E", word: "Exploration", feature: "Jobs, volunteering, internships" },
];

export function Layout() {
  const { xp } = useProgress();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-panel shadow-bar">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-6 gap-y-2.5 px-6 py-2.5 md:px-8">
          <Link to="/" className="mr-2 flex items-center gap-2.5" aria-label="TEE home">
            <span aria-hidden className="size-3.5 rounded-full bg-lamp shadow-[0_0_14px_var(--color-lamp)]" />
            <span className="text-[26px] font-bold">TEE</span>
          </Link>
          <nav aria-label="Main" className="flex flex-[1_1_640px] flex-wrap gap-2">
            {PILLARS.map((p) => (
              <NavLink
                key={p.to}
                to={p.to}
                className={({ isActive }) =>
                  `flex min-h-16 items-center gap-3 rounded-xl py-2 pr-4 pl-2.5 ${isActive ? "bg-raised shadow-[inset_0_-3px_0_var(--color-sky)]" : "hover:bg-raised/60"}`
                }
              >
                {({ isActive }) => (
                  <>
                    <LetterTile letter={p.letter} on={isActive} />
                    <span className="flex flex-col">
                      <span className="text-[17px] font-bold">{p.word}</span>
                      <span className="text-sm text-soft">{p.feature}</span>
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3" data-testid="level">
            <Ring value={xpIntoLevel(xp)} max={XP_PER_LEVEL} size={42} stroke={5} />
            <span className="flex flex-col">
              <span className="text-[17px] font-bold">Level {levelOf(xp)}</span>
              <span className="text-sm text-soft">{xp} XP</span>
            </span>
            <NavLink
              to="/settings"
              aria-label="Settings"
              className={({ isActive }) => `ml-1 flex size-12 items-center justify-center rounded-xl ${isActive ? "bg-raised shadow-[inset_0_-3px_0_var(--color-sky)]" : "hover:bg-raised/60"}`}
            >
              <SettingsIcon />
            </NavLink>
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}
