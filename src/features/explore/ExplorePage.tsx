import { useState } from "react";
import { lit, PageTitle, panel, darkButton } from "../../components/ui";
import { byDeadline, checkedLabel, deadlineText, findOpportunities, opportunities, SHORT, TYPES, type Opportunity, type OpportunityType } from "./opportunities";

const sorted = [...opportunities].sort(byDeadline);

export function ExplorePage() {
  const [type, setType] = useState<OpportunityType | "All">("All");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(sorted[0]?.id ?? null);
  const found = findOpportunities(sorted, type, query);

  if (opportunities.length === 0) {
    return (
      <main className="flex flex-1 flex-col gap-3.5 px-6 pt-5 pb-6 md:px-8">
        <PageTitle tab="Explore">Explore</PageTitle>
        <section className={`${panel} flex max-w-[640px] flex-col gap-2 p-6`}>
          <h2 className="text-[24px] font-bold">Real listings are coming soon</h2>
          <p className="text-lg">Jobs, volunteering and internships for high schoolers will show up here.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-wrap gap-6 px-6 pt-5 pb-6 md:px-8">
      <aside className="flex flex-[0_0_260px] flex-col gap-3.5">
        <PageTitle tab="Explore">Explore</PageTitle>
        <input
          type="search"
          aria-label="Search opportunities"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="h-[50px] w-full rounded-lg border-2 border-edge bg-raised px-3.5 text-lg font-bold"
        />
        <div role="group" aria-label="Type" className={`${panel} flex flex-col gap-1 p-2`}>
          {(["All", ...TYPES] as const).map((t) => {
            const on = t === type;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setType(t)}
                className={`flex min-h-12 items-center justify-between rounded-[10px] px-3 text-[17px] font-bold ${on ? "bg-sky text-ground" : "hover:bg-raised"}`}
              >
                <span>{t}</span>
                <span className={`min-w-7 rounded-full px-2 py-0.5 text-sm ${on ? "bg-white" : "bg-raised"}`}>
                  {t === "All" ? opportunities.length : opportunities.filter((o) => o.type === t).length}
                </span>
              </button>
            );
          })}
        </div>
      </aside>
      <section aria-label="Opportunities" className="flex min-w-0 flex-[1_1_480px] flex-col gap-2.5">
        <p role="status" className={found.length ? "sr-only" : "py-5 text-[22px] font-bold"}>
          {found.length ? `${found.length} found` : "No matches. Try another word."}
        </p>
        <ul className="flex flex-col gap-2.5">
          {found.map((o) => (
            <Row key={o.id} item={o} open={o.id === open} onToggle={() => setOpen(o.id === open ? null : o.id)} />
          ))}
        </ul>
      </section>
    </main>
  );
}

function Row({ item, open, onToggle }: { item: Opportunity; open: boolean; onToggle: () => void }) {
  const facts = [item.grades, item.pay, item.location].filter((f): f is string => Boolean(f));
  return (
    <li className={open ? `${lit} rounded-[14px] border border-lamp` : `${panel} rounded-[14px] hover:border-edge`}>
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-[76px] w-full items-center gap-4 rounded-[14px] px-[18px] py-3 text-left text-base">
        <span aria-hidden className={`flex size-[46px] shrink-0 items-center justify-center rounded-xl text-[15px] font-bold ${open ? "bg-ground text-lamp" : "bg-raised text-sky"}`}>
          {SHORT[item.type]}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[21px] font-bold">{item.title}</span>
          <span>
            {item.org}, {item.type}
          </span>
        </span>
        <span className="max-w-[160px] shrink-0 text-right text-lg font-bold">{deadlineText(item)}</span>
      </button>
      {open && (
        <div className="flex flex-col gap-3 pr-[18px] pb-4 pl-20">
          <p className="max-w-[62ch] text-[17px] leading-snug">{item.description}</p>
          <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
            <div className="flex flex-col gap-2">
              {facts.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {facts.map((fact) => (
                    <li key={fact} className="rounded-full border-2 border-ground px-3 py-1 text-[15px] font-bold">
                      {fact}
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-[15px] text-ground">Checked {checkedLabel(item.checked)}</p>
            </div>
            <a href={item.url} target="_blank" rel="noopener noreferrer" className={`${darkButton} min-h-[52px] text-[19px]`}>
              Learn more
              <span className="sr-only"> about {item.title} (opens in a new tab)</span>
            </a>
          </div>
        </div>
      )}
    </li>
  );
}
