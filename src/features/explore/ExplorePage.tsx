import { Fragment, useState } from "react";
import { useLocation, useNavigationType, useSearchParams } from "react-router";
import { lit, PageTitle, panel, darkButton, outlineButton } from "../../components/ui";
import { byDeadline, checkedLabel, deadlineText, findOpportunities, opportunities, TYPE_LABEL, TYPES, type Opportunity, type OpportunityType } from "./opportunities";

const sorted = [...opportunities].sort(byDeadline);

const isType = (v: string | null): v is OpportunityType => (TYPES as readonly string[]).includes(v ?? "");

export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const rawType = params.get("type");
  const type: OpportunityType | "All" = isType(rawType) ? rawType : "All";
  const urlQuery = params.get("q") ?? "";

  // The box keeps its own copy so typing stays instant (router updates run as transitions).
  // When Back or Forward changes the address, the box follows it.
  const location = useLocation();
  const navType = useNavigationType();
  const [query, setQuery] = useState(urlQuery);
  const [seen, setSeen] = useState(location);
  if (location !== seen) {
    setSeen(location);
    if (navType === "POP" && urlQuery !== query) setQuery(urlQuery);
  }

  const [open, setOpen] = useState<string | null>(null);
  const found = findOpportunities(sorted, type, query);
  const filtered = type !== "All" || query.trim() !== "";

  const chooseType = (t: OpportunityType | "All") =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (t === "All") next.delete("type");
      else next.set("type", t);
      return next;
    });

  const search = (q: string) => {
    setQuery(q);
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (q.trim()) next.set("q", q);
        else next.delete("q");
        return next;
      },
      { replace: true },
    );
  };

  const showAll = () => {
    setQuery("");
    setParams({});
  };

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
    <main className="flex flex-1 flex-col gap-5 px-6 pt-5 pb-6 md:px-8 lg:flex-row lg:items-start lg:gap-6">
      <aside className="flex flex-col gap-3.5 lg:w-[260px] lg:shrink-0">
        <div className="flex flex-col gap-1">
          <PageTitle tab="Explore">Explore</PageTitle>
          <p className="text-lg text-soft">For high schoolers in Cambridge, MA.</p>
        </div>
        <input
          type="search"
          aria-label="Search listings"
          autoComplete="off"
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder="Search listings"
          className="h-[50px] w-full rounded-lg border-2 border-edge bg-raised px-3.5 text-lg font-bold placeholder:font-normal"
        />
        <div role="group" aria-label="Type" className="flex flex-wrap gap-2 lg:flex-col lg:gap-1 lg:rounded-2xl lg:border lg:border-line lg:bg-panel lg:p-2">
          {(["All", ...TYPES] as const).map((t) => {
            const on = t === type;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => chooseType(t)}
                className={`flex min-h-11 items-center gap-2 rounded-[10px] border px-3 text-base font-bold lg:min-h-12 lg:justify-between lg:text-[17px] ${
                  on ? "border-sky bg-sky text-ground" : "border-line bg-panel hover:border-edge lg:border-transparent lg:bg-transparent lg:hover:border-transparent lg:hover:bg-raised"
                }`}
              >
                <span>{t === "All" ? "All" : TYPE_LABEL[t]}</span>
                <span className={`min-w-7 rounded-full px-2 py-0.5 text-center text-sm ${on ? "bg-white" : "bg-raised"}`}>
                  {t === "All" ? opportunities.length : opportunities.filter((o) => o.type === t).length}
                </span>
              </button>
            );
          })}
        </div>
      </aside>
      <section aria-label="Listings" className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className={filtered ? "flex min-h-11 flex-wrap items-center gap-x-3" : undefined}>
          <p role="status" className={!filtered ? "sr-only" : found.length ? "text-[17px] text-soft" : "text-[22px] font-bold"}>
            {found.length === 0 ? "No listings match." : filtered ? `${found.length} of ${opportunities.length} listings` : `${found.length} listings`}
          </p>
          {filtered && found.length > 0 && (
            <button type="button" onClick={showAll} className="min-h-11 rounded-lg px-2 text-[17px] font-bold text-sky underline hover:text-white">
              Clear<span className="sr-only"> search and type</span>
            </button>
          )}
        </div>
        {filtered && found.length === 0 && (
          <button type="button" onClick={showAll} className={`${outlineButton} min-h-12 self-start text-lg`}>
            Show all listings
          </button>
        )}
        <ul className="flex flex-col gap-2.5">
          {found.map((o) => (
            <Row key={o.id} item={o} open={o.id === open} onToggle={() => setOpen(o.id === open ? null : o.id)} />
          ))}
        </ul>
      </section>
    </main>
  );
}

/** A date or the source's words in bold; "No deadline listed" quieter, since it is the absence of a fact. */
function Deadline({ item, open, className }: { item: Opportunity; open: boolean; className: string }) {
  const known = Boolean(item.deadlineNote || item.deadline);
  const tone = known ? "font-bold" : open ? "text-ground" : "text-soft";
  return <span className={`text-[17px] ${tone} ${className}`}>{deadlineText(item)}</span>;
}

const Chevron = ({ open }: { open: boolean }) => (
  <svg
    aria-hidden
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180 text-ground" : "text-sky"}`}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const ExternalIcon = () => (
  <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
    <path d="M14 4h6v6" />
    <path d="M20 4 11 13" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

function Row({ item, open, onToggle }: { item: Opportunity; open: boolean; onToggle: () => void }) {
  const facts = [
    ["Who can apply", item.grades],
    ["Pay", item.pay],
    ["Where", item.location],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  const quiet = open ? "text-ground" : "text-soft";
  return (
    <li className={open ? `${lit} rounded-[14px] border border-lamp` : `${panel} rounded-[14px] hover:border-edge`}>
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-[76px] w-full items-center gap-4 rounded-[14px] px-[18px] py-3 text-left text-base">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[21px] leading-tight font-bold">{item.title}</span>
          <span className="flex flex-wrap gap-x-3">
            <span className={open ? "text-ground" : undefined}>{item.org}</span>
            <span className="sr-only">, </span>
            <span className={quiet}>{TYPE_LABEL[item.type]}</span>
          </span>
          <Deadline item={item} open={open} className="mt-0.5 lg:hidden" />
        </span>
        <span className={`hidden w-[240px] shrink-0 lg:block ${quiet}`}>
          {!open && <span className="line-clamp-2">{item.grades}</span>}
        </span>
        <Deadline item={item} open={open} className="hidden w-[170px] shrink-0 text-right lg:block" />
        <Chevron open={open} />
      </button>
      {open && (
        <div className="flex flex-col gap-4 px-[18px] pb-5">
          <p className="max-w-[62ch] text-[17px] leading-snug">{item.description}</p>
          {facts.length > 0 && (
            <dl className="grid grid-cols-1 text-[17px] sm:grid-cols-[max-content_1fr] sm:gap-x-4 sm:gap-y-1.5">
              {facts.map(([label, value]) => (
                <Fragment key={label}>
                  <dt>{label}</dt>
                  <dd className="mb-2 font-bold last:mb-0 sm:mb-0">{value}</dd>
                </Fragment>
              ))}
            </dl>
          )}
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
            <p className="text-[15px] text-ground">Last checked {checkedLabel(item.checked)}</p>
            <a href={item.url} target="_blank" rel="noopener noreferrer" className={`${darkButton} min-h-[52px] gap-2.5 text-[19px] whitespace-nowrap max-sm:px-5 max-sm:text-[17px]`}>
              Open the official page
              <span className="sr-only"> for {item.title} (opens in a new tab)</span>
              <ExternalIcon />
            </a>
          </div>
        </div>
      )}
    </li>
  );
}
