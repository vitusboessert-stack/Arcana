import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronDown, X, Plus } from "lucide-react";
import { ITEMS, type HeroSave } from "../types/arcana";
import { RewardIcon } from "./RewardIcons";
import { today } from "../engine/game";
import {
  legacy,
  original,
  awards,
  trees,
  plants,
  prices,
  requirements,
  decor,
  decorPrices,
  growth,
  upgrade,
  place,
  purchase,
  stages,
  costs,
  levels,
  type Finish,
  type Milestone,
} from "../engine/legacy";
import { previewWeapon } from "../sprites/paintedArt";
import { CompanionMotionSheet } from "./CompanionMotionSheet";
import "./legacy.css";
const art = import.meta.glob("../assets/legacy/*.{webp,svg}", {
  eager: true,
  import: "default",
}) as Record<string, string>;
const image = (id: string) =>
  art["../assets/legacy/" + id + ".svg"] ??
  art["../assets/legacy/" + id + ".webp"];
type Props = { save: HeroSave; update: (fn: (s: HeroSave) => void) => void };
function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <CompanionMotionSheet
      label={title}
      className="legacy-sheet"
      onClose={close}
    >
      {(dismiss) => (
        <section>
          <header>
            <h2>{title}</h2>
            <button aria-label="Close" onClick={() => dismiss()}>
              <X size={19} />
            </button>
          </header>
          {children}
        </section>
      )}
    </CompanionMotionSheet>
  );
}
export function LegacyPage({
  section,
  back,
  ...props
}: Props & { section: string; back: () => void }) {
  return (
    <main className="legacy" key={section}>
      <header>
        <button aria-label="Back" onClick={back}>
          <ChevronLeft />
        </button>
        <h1>{section}</h1>
      </header>
      {section === "The Forge" ? (
        <Forge {...props} />
      ) : section === "The Grove" ? (
        <Grove {...props} />
      ) : (
        <Hall {...props} />
      )}
    </main>
  );
}
function Hearth() {
  return (
    <svg
      aria-hidden="true"
      className="ls-hearth"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <path
        fill="#ff9c45"
        d="M10 99Q-2 82 14 49Q13 68 25 71C13 39 47 37 40 4C74 38 41 54 66 66Q81 55 76 32Q105 66 88 99Z"
      />
      <path
        fill="#ffd078"
        d="M24 99Q12 84 29 63Q32 78 40 78Q37 62 58 40Q52 68 73 73Q82 85 74 99Z"
      />
      <path fill="#ffe3a1" d="M40 99Q34 90 49 72L61 99Z" />
    </svg>
  );
}
function Forge({ save, update }: Props) {
  const l = legacy(save),
    weapons = ITEMS.filter(
      (i) => i.slot === "Weapon" && save.owned.includes(i.id),
    );
  const [id, select] = useState(""),
    [panel, open] = useState("");
  const item = weapons.find((i) => i.id === id);
  const picker = weapons.map((w) => (
    <button
      className="ls-line"
      key={w.id}
      onClick={() => {
        select(w.id);
        open(panel === "Weapons" ? "" : panel);
      }}
    >
      <svg
        viewBox="0 0 50 65"
        dangerouslySetInnerHTML={{
          __html: previewWeapon(w.sprite, l.finishes[w.id] ?? original),
        }}
      />
      {w.name}
      <small>
        {w.id === save.equipped.Weapon
          ? "Equipped"
          : stages[l.finishes[w.id]?.max || 0]}
      </small>
    </button>
  ));
  if (!item)
    return (
      <>
        <div className="ls-scene forge">
          <Hearth />
          <button className="ls-preview" onClick={() => open("Weapons")}>
            Current
            <Plus />
          </button>
          <span className="ls-arrow">»</span>
          <button className="ls-preview future" onClick={() => open("Weapons")}>
            Upgraded
          </button>
          <div className="ls-forgebar">
            <button onClick={() => open("Weapons")}>
              Select weapon <ChevronDown size={15} />
              <small>{weapons.length} available</small>
            </button>
            <button className="ls-action" disabled>
              Upgrade
            </button>
          </div>
        </div>
        <div className="ls-controls">
          {["Weapons", "Appearance", "Mastery"].map((v) => (
            <button key={v} onClick={() => open(v)}>
              {v}
            </button>
          ))}
        </div>
        {panel && (
          <Sheet title="Weapons" close={() => open("")}>
            {weapons.length ? (
              picker
            ) : (
              <p>Acquire a weapon in Merlin’s Market to begin.</p>
            )}
          </Sheet>
        )}
      </>
    );
  const f = l.finishes[item.id] ?? original,
    next = f.max + 1,
    price = costs[next],
    h = l.history[item.id] ?? { minutes: 0, tasks: 0, bosses: 0 };
  const mastered = h.tasks >= 100 || h.minutes >= 600 || h.bosses >= 5;
  const apply = (patch: Partial<Finish>) =>
    update((s) => {
      legacy(s).finishes[item.id] = { ...f, ...patch };
    });
  const preview = (stage: number) => (
    <svg
      viewBox="0 0 50 65"
      dangerouslySetInnerHTML={{
        __html: previewWeapon(item.sprite, { ...f, stage }),
      }}
    />
  );
  return (
    <>
      <div className="ls-scene forge">
        <Hearth />
        <button className="ls-preview" onClick={() => open("Appearance")}>
          Current{preview(f.stage)}
        </button>
        <span className="ls-arrow">»</span>
        <button
          className="ls-preview future"
          onClick={() => open(price ? "Upgrade" : "Appearance")}
        >
          {price ? "Upgraded" : "Eternal"}
          {preview(Math.min(4, next))}
        </button>
        <div className="ls-forgebar">
          <button onClick={() => open("Weapons")}>
            {item.name} <ChevronDown size={15} />
            <small>{stages[f.stage]}</small>
            <span>
              {stages.map((v, i) => (
                <i key={v} style={{ opacity: i <= f.max ? 1 : 0.22 }}>
                  ◆{" "}
                </i>
              ))}
            </span>
          </button>
          <div>
            {price && (
              <span>
                <RewardIcon kind="gold" /> {price.toLocaleString()}
              </span>
            )}
            <button
              className="ls-action"
              onClick={() => open(price ? "Upgrade" : "Appearance")}
            >
              {price ? "Upgrade" : "Style"}
            </button>
          </div>
        </div>
      </div>
      <div className="ls-controls">
        <button onClick={() => open("Weapons")}>Weapons</button>
        <button onClick={() => open("Appearance")}>Appearance</button>
        <button onClick={() => open("Mastery")}>Mastery</button>
      </div>
      {panel && (
        <Sheet title={panel} close={() => open("")}>
          {panel === "Weapons" && picker}
          {panel === "Upgrade" && (
            <>
              <div className="ls-compare">
                {preview(f.stage)} → {preview(next)}
              </div>
              <h3>
                {item.name} · {stages[next]}
              </h3>
              <p>
                {["", "Novice", "Expert", "Master", "Legend"][next]} · Lv.{" "}
                {levels[next]} required · You are Lv. {save.level}
              </p>
              <p>
                {save.gold.toLocaleString()} gold available. Unlock this look
                permanently. Stats stay the same.
              </p>
              <button
                className="ls-action"
                disabled={save.gold < price || save.level < levels[next]}
                onClick={() => {
                  update((s) => upgrade(s, item.id, next));
                  open("");
                }}
              >
                Confirm · {price.toLocaleString()} gold
              </button>
            </>
          )}
          {panel === "Appearance" && (
            <>
              <div className="ls-compare">{preview(f.stage)}</div>
              <h3>{item.name}</h3>
              <div className="ls-options">
                {stages.map((name, i) => (
                  <button
                    key={name}
                    aria-pressed={i === f.stage}
                    disabled={i > f.max}
                    onClick={() => apply({ stage: i })}
                  >
                    {name}
                  </button>
                ))}
              </div>
              {(["metal", "gem"] as const).map((key) => (
                <div key={key}>
                  <h3>
                    {key === "metal" ? "Material · Adept Lv. 10" : "Crystal"}
                  </h3>
                  <div className="ls-options">
                    {(key === "metal"
                      ? ["Original", "Silver", "Copper", "Jade"]
                      : ["Original", "Mint", "Ruby", "Amber"]
                    ).map((v, i) => (
                      <button
                        key={v}
                        aria-pressed={i === f[key]}
                        disabled={key === "metal" && save.level < 10 && i !== 0}
                        onClick={() => apply({ [key]: i })}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button
                className="ls-line"
                disabled={!mastered}
                aria-pressed={f.rune}
                onClick={() => apply({ rune: !f.rune })}
              >
                Starlight runes ·{" "}
                {mastered ? (f.rune ? "On" : "Off") : "Mastery required"}
              </button>
            </>
          )}
          {panel === "Mastery" && (
            <>
              <h3>{item.name}</h3>
              <p>
                Unlock Starlight runes with 100 tasks, 10 focus hours or 5 boss
                victories while equipped.
              </p>
              {ITEMS.filter((i) => i.id === item.id || l.history[i.id])
                .sort(
                  (a, b) => Number(b.id === item.id) - Number(a.id === item.id),
                )
                .map((i) => {
                  const m = l.history[i.id];
                  return (
                    <div className="ls-line" key={i.id}>
                      {i.name}
                      <small>
                        {m?.tasks || 0} tasks · {m?.minutes || 0} min ·{" "}
                        {m?.bosses || 0} wins
                      </small>
                    </div>
                  );
                })}
            </>
          )}
        </Sheet>
      )}
    </>
  );
}
const points = [
  [17, 62, 24],
  [81, 62, 25],
  [31, 69, 27],
  [67, 73, 28],
  [17, 83, 33],
  [81, 85, 32],
  [36, 94, 38],
  [71, 96, 40],
];
function position([x, y, w]: number[]) {
  return { left: x + "%", top: y + "%", width: w + "%" };
}
function Grove({ save, update }: Props) {
  const l = legacy(save),
    stage = growth.filter((v) => l.peak >= v).length - 1;
  const season = ["Winter", "Spring", "Summer", "Autumn"][
    Math.floor(((new Date().getMonth() + 1) % 12) / 3)
  ];
  const [edit, setEdit] = useState(false),
    [slot, setSlot] = useState(-1);
  return (
    <>
      <div className={"ls-scene grove " + season}>
        <button
          className="ls-object elder"
          aria-label={trees[stage]}
          style={position([50, 56.1, [13, 22, 44, 63, 73, 80][stage]])}
          onClick={() => setSlot(-2)}
        >
          <img src={image("b" + stage)} alt="" />
        </button>
        {points.map((p, i) => {
          const n = l.garden[i];
          return (
            (edit || n !== undefined) && (
              <button
                key={i}
                aria-label={plants[n] || "Plant here"}
                className="ls-object"
                style={position(p)}
                onClick={() => setSlot(i)}
              >
                {n !== undefined ? (
                  <img src={image("g" + n)} alt="" />
                ) : (
                  <Plus />
                )}
              </button>
            )
          );
        })}
      </div>
      <div className="ls-controls">
        <button onClick={() => setSlot(-2)}>
          {trees[stage]} · {season}
        </button>
        <button className="ls-action" onClick={() => setEdit(!edit)}>
          {edit ? "Done" : "Edit garden"}
        </button>
      </div>
      {slot !== -1 && (
        <Sheet
          close={() => setSlot(-1)}
          title={slot === -2 ? trees[stage] : "Garden · " + save.gold + " gold"}
        >
          {slot === -2 ? (
            <>
              <p>
                Each task or 10 focus minutes adds one growth point. A clean day
                adds two and a boss victory adds five. Your tree stays with you
                through every season.
              </p>
              {trees.map((t, i) => (
                <div className="ls-line" key={t}>
                  <img src={image("b" + i)} />
                  {t}
                  <small>{i <= stage ? "✓" : l.peak + " / " + growth[i]}</small>
                </div>
              ))}
            </>
          ) : (
            <>
              {l.garden[slot] !== undefined && (
                <button
                  className="ls-line"
                  onClick={() => {
                    update((s) => {
                      delete legacy(s).garden[slot];
                    });
                    setSlot(-1);
                  }}
                >
                  Remove {plants[l.garden[slot]]} · Keep in collection
                </button>
              )}
              {plants.map((name, i) => {
                const owned = l.plants.includes(i);
                return (
                  <button
                    className="ls-line"
                    key={name}
                    disabled={!owned && (!prices[i] || save.gold < prices[i])}
                    onClick={() => {
                      update((s) => {
                        if (!owned) purchase(s, true, i);
                        if (legacy(s).plants.includes(i))
                          place(legacy(s).garden, slot, i);
                      });
                      setSlot(-1);
                    }}
                  >
                    <img src={image("g" + i)} />
                    {name}
                    <small>
                      {owned
                        ? Object.values(l.garden).includes(i)
                          ? "Move here"
                          : "Place"
                        : prices[i]
                          ? "Buy & place · " + prices[i]
                          : requirements[i - 10]}
                    </small>
                  </button>
                );
              })}
            </>
          )}
        </Sheet>
      )}
    </>
  );
}
const pedestals = [
  [25.4, 51.3, 9],
  [49.25, 47.4, 14],
  [82.4, 50.65, 9],
  [21.4, 66.25, 14],
  [79.6, 65.9, 14],
  [32, 31, 10],
  [62, 36, 9],
  [24, 83, 12],
  [76, 83, 12],
  [39, 74.5, 10],
  [61, 74.5, 10],
  [50, 85, 12],
  [13, 56.6, 7],
  [87, 56.6, 7],
  [50, 65, 8],
];
function Hall({ save, update }: Props) {
  const l = legacy(save),
    all = [...awards.map((m) => ({ ...m, date: l.dates[m.id] })), ...l.goals];
  const [panel, open] = useState(""),
    [slot, focus] = useState(1),
    [id, select] = useState(""),
    [artwork, choose] = useState(1);
  const current = all.find((g) => g.id === id);
  const visible = (i: number) => l.visible.includes(i);
  function show(m: Milestone) {
    select(m.id);
    open("Memory");
  }
  return (
    <>
      <div
        className={
          "ls-scene hall " + l.visible.map((i) => "decor" + i).join(" ")
        }
      >
        {pedestals.map((p, i) => {
          if (i > 6 && !l.purchases.includes(0)) return null;
          const m = all.find((a) => a.id === l.hall[i]);
          return (
            <button
              key={i}
              className={
                "ls-object exhibit " +
                (i > 6 ? "extra" : i > 4 ? "hanging" : "")
              }
              aria-label={m?.name || "Display trophy " + (i + 1)}
              style={position(p)}
              onClick={() => {
                focus(i);
                if (m) show(m);
                else open("Display");
              }}
            >
              {i > 6 && (
                <svg className="plinth" aria-hidden="true" viewBox="0 0 100 62">
                  <ellipse
                    cx="50"
                    cy="53"
                    rx="50"
                    ry="8"
                    fill="#281936"
                    opacity=".36"
                  />
                  <path
                    fill="#473347"
                    d="M4 43L19 39H81L96 43V52L79 56H20L4 51Z"
                  />
                  <path fill="#805567" d="M4 43L19 39H81L96 43L79 48H20Z" />
                  <path fill="#594054" d="M11 9H89V42L76 45H24L11 42Z" />
                  <path fill="#392b41" d="M11 9L25 13V45L11 42Z" />
                  <path fill="#996774" d="M76 13L89 9V42L76 45Z" />
                  <path fill="#67495a" d="M3 5H97V14L78 17H22L3 14Z" />
                  <path fill="#cc8f79" d="M78 10L97 5V14L78 17Z" />
                  <path fill="#b5817b" d="M3 5L21 1H78L97 5L78 10H21Z" />
                  {visible(1) && (
                    <path
                      fill="#dfab76"
                      d="M3 5L21 9H78L97 5V7L78 11H21L3 7Z M50 21L52 28L58 30L52 32L50 39L48 32L42 30L48 28Z"
                    />
                  )}
                </svg>
              )}
              {m ? <img src={image("t" + m.art)} alt="" /> : <Plus />}
            </button>
          );
        })}
      </div>
      <div className="ls-controls">
        <button onClick={() => open("Milestones")}>Milestones</button>
        <button onClick={() => open("Gallery")}>Gallery</button>
        <button className="ls-action" onClick={() => open("New milestone")}>
          + New
        </button>
      </div>
      {panel && (
        <Sheet close={() => open("")} title={panel}>
          {panel === "Gallery" && (
            <>
              <p>{save.gold} gold · Gallery upgrades</p>
              {decor.map((name, i) => (
                <button
                  className="ls-line"
                  key={name}
                  disabled={
                    l.purchases.includes(i)
                      ? i === 0
                      : save.gold < decorPrices[i]
                  }
                  onClick={() =>
                    update((s) => {
                      const a = legacy(s);
                      if (!a.purchases.includes(i)) purchase(s, false, i);
                      else
                        a.visible = visible(i)
                          ? a.visible.filter((v) => v !== i)
                          : [...a.visible, i];
                    })
                  }
                >
                  {name}
                  <small>
                    {l.purchases.includes(i)
                      ? i === 0
                        ? "Installed"
                        : visible(i)
                          ? "Hide"
                          : "Show"
                      : "Buy · " + decorPrices[i]}
                  </small>
                </button>
              ))}
            </>
          )}
          {(panel === "Display" || panel === "Milestones") && (
            <>
              {panel === "Display" && l.hall[slot] && (
                <button
                  className="ls-line"
                  onClick={() => {
                    update((s) => {
                      delete legacy(s).hall[slot];
                    });
                    open("");
                  }}
                >
                  Clear display
                </button>
              )}
              {all
                .sort((a, b) => Number(!!b.date) - Number(!!a.date))
                .map((m) => (
                  <button
                    key={m.id}
                    className="ls-line"
                    disabled={
                      !m.date && (panel === "Display" || m.kind === "auto")
                    }
                    onClick={() => {
                      if (panel === "Display") {
                        update((s) => place(legacy(s).hall, slot, m.id));
                        open("");
                      } else show(m);
                    }}
                  >
                    <img src={image("t" + m.art)} />
                    {m.name}
                    <small>
                      {m.date
                        ? panel === "Display"
                          ? Object.values(l.hall).includes(m.id)
                            ? "Move here"
                            : "Display"
                          : m.date
                        : m.target}
                    </small>
                  </button>
                ))}
              <button
                className="ls-action"
                onClick={() => open("New milestone")}
              >
                New milestone
              </button>
            </>
          )}
          {panel === "New milestone" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget),
                  read = (key: string) => String(data.get(key)).trim();
                if (!read("name") || !read("target")) return;
                const m = {
                  id: crypto.randomUUID(),
                  art: artwork,
                  kind: read("kind"),
                  name: read("name"),
                  description: read("description"),
                  target: read("target"),
                };
                update((s) => {
                  legacy(s).goals.push(m);
                });
                show(m);
              }}
            >
              <input
                name="name"
                placeholder="Name"
                required
                pattern=".*\S.*"
                maxLength={70}
              />
              <textarea
                name="description"
                placeholder="What does this mean to you?"
                maxLength={800}
              />
              <input
                name="target"
                placeholder="Goal"
                required
                pattern=".*\S.*"
                maxLength={200}
              />
              <select name="kind" aria-label="Milestone type">
                {["Personal", "Annual goal", "Semester", "Studies"].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
              <h3>Choose a trophy</h3>
              <div className="ls-options">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={i === artwork}
                    aria-label={awards[i]?.name ?? (i === 7 ? "Wolf" : "Sword")}
                    onClick={() => choose(i)}
                  >
                    <img src={image("t" + i)} />
                  </button>
                ))}
              </div>
              <button className="ls-action">Create milestone</button>
            </form>
          )}
          {panel === "Memory" && current && (
            <>
              <img className="ls-statue" src={image("t" + current.art)} />
              <h3>{current.name}</h3>
              <p>{current.description}</p>
              <p>
                {current.target} · {current.date || "In progress"}
              </p>
              {!current.date ? (
                <button
                  className="ls-action"
                  onClick={() =>
                    update((s) => {
                      const g = legacy(s).goals.find((v) => v.id === id);
                      if (g && !g.date) g.date = today();
                    })
                  }
                >
                  Mark as achieved
                </button>
              ) : (
                <>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const note = String(
                        new FormData(e.currentTarget).get("note"),
                      );
                      update((s) => {
                        legacy(s).notes[id] = note;
                      });
                      open("");
                    }}
                  >
                    <textarea
                      name="note"
                      placeholder="Personal memory"
                      defaultValue={l.notes[id]}
                      maxLength={1000}
                    />
                    <button className="ls-action">Save memory</button>
                  </form>
                  {l.hall[slot] === id ? (
                    <button className="ls-line" onClick={() => open("Display")}>
                      Change display
                    </button>
                  ) : (
                    <p>Tap a pedestal or banner to place your trophy.</p>
                  )}
                </>
              )}
            </>
          )}
        </Sheet>
      )}
    </>
  );
}
