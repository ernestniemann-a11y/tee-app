import { Link } from "react-router";
import { ChatIcon, InfoIcon, PencilIcon } from "../../components/icons";
import { lit, PageTitle, raised, skyButton, Tag } from "../../components/ui";
import { tools } from "./tools";

const ICONS: Record<string, typeof PencilIcon> = { "prompt-maker": PencilIcon };

export function ToolsPage() {
  const live = tools.filter((t) => t.status === "live");
  const soon = tools.filter((t) => t.status === "soon");
  return (
    <main className="flex flex-1 flex-col gap-5 px-6 pt-6 pb-7 md:px-8">
      <div>
        <PageTitle tab="Tools">Tools</PageTitle>
        <p className="mt-1.5 text-lg text-soft">AI tools that help you study. Nothing you type is saved.</p>
      </div>
      <div className="grid flex-1 gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-5">
          {live.map((t) => {
            const Icon = ICONS[t.id] ?? PencilIcon;
            return (
              <Link key={t.id} to={t.path ?? "/tools"} className={`${raised} flex flex-1 flex-col justify-between gap-[18px] p-[26px] hover:border-edge`}>
                <span className="flex items-center gap-4">
                  <span className="flex size-[60px] items-center justify-center rounded-[14px] bg-sky-tint text-sky">
                    <Icon size={32} />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[30px] font-bold">{t.name}</span>
                    <span className="text-[17px] text-soft">{t.description}</span>
                  </span>
                </span>
                {t.id === "prompt-maker" && (
                  <span aria-hidden className={`${lit} block rounded-[14px] px-[22px] py-5 text-xl leading-normal`}>
                    Act as my study coach. Ask me 5 questions about <b className="underline decoration-[3px] underline-offset-4">photosynthesis</b> for a high school science
                    class, one at a time...
                  </span>
                )}
                <span className="flex flex-wrap items-center justify-between gap-3">
                  <span className="flex flex-wrap gap-2">
                    {t.tags.map((tag) => (
                      <Tag key={tag} className="bg-panel">
                        {tag}
                      </Tag>
                    ))}
                  </span>
                  <span className={`${skyButton} min-h-14 text-xl`}>Open {t.name}</span>
                </span>
              </Link>
            );
          })}
        </div>
        <div className="flex flex-col gap-5">
          {soon.map((t) => (
            <section key={t.id} className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-edge p-[22px]">
              <div className="flex items-center gap-3.5">
                <span className="flex size-[52px] items-center justify-center rounded-xl bg-panel text-soft">
                  <ChatIcon size={28} />
                </span>
                <span className="flex flex-col">
                  <span className="text-2xl font-bold">{t.name}</span>
                  <span className="text-base text-soft">Coming soon</span>
                </span>
              </div>
              <p className="text-[17px] leading-normal text-soft">{t.description}</p>
            </section>
          ))}
          <section className="flex gap-3.5 rounded-2xl bg-sky-tint px-[22px] py-[18px]">
            <span className="text-sky">
              <InfoIcon size={26} />
            </span>
            <p className="text-[17px] leading-normal">New here? Prompt Maker is the fastest way to get better answers from AI for schoolwork.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
