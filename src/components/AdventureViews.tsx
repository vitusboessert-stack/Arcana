import { useState, type FormEvent } from 'react';
import { BookOpen, Check, ChevronLeft, ChevronRight, Flag, Flame, Plus } from 'lucide-react';
import { WORLD_MAPS, WORLD_REGIONS, type HeroSave, type WorldMapId } from '../types/arcana';
import { CAMP_QUESTS, campProgress, completedChapters, readAdventure, type CampStatue } from '../engine/adventure';
import { sceneUrl } from './sceneArt';

const ACTION = 'min-h-10 rounded-xl border border-white/10 bg-[#2b2435] px-3 text-xs font-semibold text-[#f4edf9] hover:bg-[#3b2e49] disabled:opacity-45';
const PANEL = 'rounded-2xl border border-white/10 bg-[#19171f] p-4';

export function CampAdventure({ save, mapId, onChoose, onPlace, onAlbum }: {
  save: HeroSave;
  mapId: WorldMapId;
  onChoose: (mapId: WorldMapId, route: 0 | 1, todoId?: string) => void;
  onPlace: (item: { banner: WorldMapId | null } | { statue: CampStatue | null }) => void;
  onAlbum: () => void;
}) {
  const de = save.language === 'de';
  const lang = de ? 0 : 1;
  const quest = CAMP_QUESTS[mapId];
  const commission = readAdventure(save).commissions[mapId];
  const openTodos = save.todos.filter((todo) => !todo.done);
  const linkedTodo = openTodos.find(({ id }) => id === commission?.todoId);
  const [pickedTodo, setPickedTodo] = useState('');
  const [bannerPlacement, setBannerPlacement] = useState(0);
  const camp = campProgress(save);
  const banners = completedChapters(save);
  const campRegion = WORLD_REGIONS.find(({ id }) => id === save.world.currentRegionId);
  const availableTodos = openTodos.some(({ id }) => id === pickedTodo) ? pickedTodo : '';
  const route = commission && quest.routes[commission.route];

  return (
    <div className="space-y-3">
      <section className={PANEL}>
        <div className="flex items-center gap-2 text-[#efb47d]">
          <Flame className="h-4 w-4" aria-hidden="true" />
          <p className="text-xs font-semibold">{de ? 'Lagerfeuer-Auftrag' : 'Campfire Commission'}</p>
        </div>
        <h3 className="mt-1 text-base font-bold text-white">{quest.title[lang]}</h3>
        <p className="mt-1 text-sm leading-snug text-[#c5bdcc]">{quest.pitch[lang]}</p>
        {commission?.completedOn && route ? (
          <div className="mt-3 rounded-xl border border-[#557864] bg-[#192922] p-3 text-sm text-[#d3efde]">
            <p className="flex items-center gap-2 font-semibold"><Check className="h-4 w-4" aria-hidden="true" />{route.place[lang]}</p>
            <p className="mt-1">{route.result[lang]}</p>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={ACTION} disabled={Boolean(save.focus.active)} onClick={() => onChoose(mapId, 0)}>
                {quest.routes[0].title[lang]} · 25 {de ? 'Min. Fokus' : 'min focus'}
              </button>
              {commission?.route === 0 && <span className="text-xs text-[#b8a9cd]">{de ? 'Fokusweg gewählt' : 'Focus route selected'}</span>}
            </div>
            <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
              event.preventDefault();
              if (availableTodos) onChoose(mapId, 1, availableTodos);
            }}>
              <label className="min-w-0 flex-1 text-xs text-[#c5bdcc]">
                <span className="block font-semibold">{quest.routes[1].title[lang]}</span>
                <select value={availableTodos} onChange={(event) => setPickedTodo(event.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-white/15 bg-[#111116] px-2 text-white">
                  <option value="">{de ? 'Offenes To-Do wählen' : 'Choose an open to-do'}</option>
                  {openTodos.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
                </select>
              </label>
              <button className={ACTION} disabled={!availableTodos}>{de ? 'Verknüpfen' : 'Link'}</button>
            </form>
            {commission?.route === 1 && <p className="text-xs text-[#b8a9cd]">{linkedTodo
              ? `${de ? 'Verknüpft' : 'Linked'} · ${linkedTodo.title}`
              : de ? 'Das verknüpfte To-Do fehlt. Wähle ein neues.' : 'The linked to-do is missing. Choose another.'}</p>}
          </div>
        )}
      </section>

      <section className={PANEL}>
        <h3 className="flex items-center gap-2 text-base font-bold text-white">
          <Flag aria-hidden="true" className="h-4 w-4 text-[#eab949]" />{de ? 'Dein Lager' : 'Your Camp'} · {campRegion?.name}
        </h3>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-[#111119] px-3 py-2">
          <p className="text-xs text-[#c5bdcc]">{de ? 'Aktive Tage' : 'Active days'} {camp.activeDays.length}/7 · {de ? 'Fokus' : 'Focus'} {camp.focusSessions}/10</p>
          <div className="flex items-center gap-2" aria-hidden="true">
            {camp.banner && <CampPixelArt key={bannerPlacement} kind="banner"
              color={WORLD_MAPS.find(({ id }) => id === camp.banner)?.accent} animate={bannerPlacement > 0} />}
            {camp.statue && <CampPixelArt kind={camp.statue} />}
          </div>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <label className="text-xs text-[#c5bdcc]">
            {de ? 'Kapitelbanner' : 'Chapter banner'}
            <select className="mt-1 min-h-10 w-full rounded-xl border border-white/15 bg-[#111116] px-2 text-white" value={camp.banner ?? ''}
              onChange={(event) => {
                onPlace({ banner: banners.find(({ id }) => id === event.target.value)?.id ?? null });
                setBannerPlacement((count) => count + 1);
              }}>
              <option value="">{de ? 'Kein Banner' : 'No banner'}</option>
              {banners.map(({ id, titleDe, titleEn }) => <option key={id} value={id}>{de ? titleDe : titleEn}</option>)}
            </select>
          </label>
          <label className="text-xs text-[#c5bdcc]">
            Statue
            <select className="mt-1 min-h-10 w-full rounded-xl border border-white/15 bg-[#111116] px-2 text-white" value={camp.statue ?? ''}
              onChange={(event) => onPlace({ statue: event.target.value === 'owl' ? 'owl' : event.target.value === 'warden' ? 'warden' : null })}>
              <option value="">{de ? 'Keine Statue' : 'No statue'}</option>
              <option value="warden" disabled={camp.activeDays.length < 7}>{de ? 'Waldhüter · 7 aktive Tage' : 'Warden · 7 active days'}</option>
              <option value="owl" disabled={camp.focusSessions < 10}>{de ? 'Eule · 10 Fokus-Sessions' : 'Owl · 10 focus sessions'}</option>
            </select>
          </label>
        </div>
        <button type="button" className={`${ACTION} mt-3 inline-flex items-center gap-2`} onClick={onAlbum}>
          <BookOpen className="h-4 w-4" aria-hidden="true" />{de ? 'Reisealbum' : 'Travel Album'}
        </button>
      </section>
    </div>
  );
}

export function CampPixelArt({ kind, color = '#538ccf', animate = false }: {
  kind: 'banner' | CampStatue | 'merchant' | 'landmark'; color?: string; animate?: boolean;
}) {
  return (
    <svg className={`pixel-svg h-8 w-7 ${animate ? 'camp-banner-unroll' : ''}`} viewBox="0 0 16 19" shapeRendering="crispEdges" aria-hidden="true">
      {kind === 'banner' ? (
        <>
          <path d="M7 1h2v18H7zM1 3h14v2H1z" fill="#edbe6b" />
          <path d="M3 5h10v9h-2v2H9v2H7v-2H5v-2H3z" fill={color} />
          <path d="M3 5h1v9H3zm9 0h1v9h-1zM7 7h2v2h2v2H9v2H7v-2H5V9h2z" fill="#f3d683" />
        </>
      ) : kind === 'merchant' ? (
        <>
          <path d="M5 5h6v6H5z" fill="#d8a277" />
          <path d="M3 5h10v2H3zm2-3h6v3H5z" fill="#d09c52" />
          <path d="M3 11h10v6H3z" fill="#855038" />
          <path d="M6 11h4v5H6z" fill="#ecbd5d" />
          <path d="M4 17h3v2H4zm5 0h3v2H9z" fill="#40303a" />
        </>
      ) : kind === 'landmark' ? (
        <>
          <path d="M6 1h4v3h3v4h-3v3H6V8H3V4h3z" fill="#fff1a8" />
          <path d="M7 4h2v4H7zM6 12h4v2H6z" fill={color} />
        </>
      ) : (
        <>
          <path d="M2 16h12v3H2zM4 13h8v3H4z" fill="#65657b" />
          {kind === 'owl' ? (
            <path d="M4 3h2v2h4V3h2v9H4zm1 4v2h2V7zm4 0v2h2V7z" fill="#adb3c1" fillRule="evenodd" />
          ) : <path d="M6 2h4v5h2v6H4V7h2zM3 6h1v7H3z" fill="#a5acae" />}
        </>
      )}
    </svg>
  );
}

export function AdventureChains({ save, onCreate, onRestore }: {
  save: HeroSave; onCreate: (title: string, steps: string[]) => void; onRestore: (id: string) => void;
}) {
  const de = save.language === 'de';
  const chains = readAdventure(save).chains;
  const [title, setTitle] = useState('');
  const [steps, setSteps] = useState('');
  const lines = steps.split('\n').map((line) => line.trim()).filter(Boolean);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (lines.length < 2 || !title.trim()) return;
    onCreate(title, lines);
    setTitle('');
    setSteps('');
  }

  return (
    <section className={PANEL}>
      <h2 className="text-base font-bold text-white">{de ? 'Abenteuerketten' : 'Adventure Chains'}</h2>
      {chains.map((chain) => (
        <div key={chain.id} className="mt-3 rounded-xl border border-white/10 bg-[#111116] p-3">
          <div className="flex justify-between gap-2">
            <h3 className="break-words text-sm font-bold text-white">{chain.title}</h3>
            <span className="shrink-0 text-xs text-[#eab949]">{chain.next}/{chain.steps.length}</span>
          </div>
          <ol className="mt-2 space-y-1">
            {chain.steps.map((step, index) => (
              <li key={index} aria-current={index === chain.next ? 'step' : undefined}
                className={`flex items-baseline gap-2 break-words text-xs ${index === chain.next ? 'font-bold text-[#e4c6ff]' : 'text-[#a39caf]'}`}>
                <span aria-hidden="true">{index < chain.next ? '✓' : index === chain.next ? '◆' : '◇'}</span>
                {step}
              </li>
            ))}
          </ol>
          {chain.next < chain.steps.length && !save.todos.some(({ id }) => id === chain.todoId) && (
            <button type="button" className={`${ACTION} mt-2`} onClick={() => onRestore(chain.id)}>{de ? 'Aktuelle Aufgabe wiederherstellen' : 'Restore current to-do'}</button>
          )}
        </div>
      ))}
      <details className="mt-3">
        <summary className="cursor-pointer text-xs font-semibold text-[#d6bbec]">{de ? 'Neue Abenteuerkette' : 'New adventure chain'}</summary>
        <form className="mt-3 space-y-2" onSubmit={submit}>
          <label className="block text-xs text-[#c5bdcc]">{de ? 'Projektname' : 'Project name'}
            <input maxLength={70} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 min-h-10 w-full rounded-xl border border-white/10 bg-[#111116] px-3 text-base text-white" />
          </label>
          <label className="block text-xs text-[#c5bdcc]">{de ? 'Mindestens zwei Etappen, eine pro Zeile' : 'At least two steps, one per line'}
            <textarea rows={3} maxLength={850} value={steps} onChange={(event) => setSteps(event.target.value)}
              placeholder={de ? 'Lebenslauf\nAnschreiben\nVersand' : 'Résumé\nCover letter\nSend application'}
              className="mt-1 w-full rounded-xl border border-white/10 bg-[#111116] p-3 text-base text-white" />
          </label>
          <button type="submit" className={`${ACTION} inline-flex items-center gap-1`} disabled={!title.trim() || lines.length < 2}>
            <Plus className="h-4 w-4" aria-hidden="true" />{de ? 'Kette starten' : 'Start chain'}
          </button>
        </form>
      </details>
    </section>
  );
}

const ALBUM_ART: Record<WorldMapId, string> = {
  'map-1': 'whispering-woods', 'map-2': 'the-last-sanctuary', 'map-3': 'silver-citadel',
  'map-4': 'iron-forge', 'map-5': 'moonlit-ruins',
};

export function TravelAlbum({ save, onSave }: { save: HeroSave; onSave: (id: WorldMapId, note: string) => void }) {
  const de = save.language === 'de';
  const chapters = completedChapters(save);
  const [index, setIndex] = useState(0);
  const pageIndex = Math.min(index, Math.max(0, chapters.length - 1));
  const page = chapters[pageIndex];
  const adventure = readAdventure(save);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#755945] bg-[#201a20]">
      {page ? (
        <div key={page.id} className="section-enter">
          <img alt="" className="pixel-svg aspect-[3/1] w-full object-cover" src={sceneUrl(ALBUM_ART[page.id])} />
          <div className="p-4">
            <p className="text-xs font-bold tracking-wider text-[#e3bf81]">{de ? 'Kapitel' : 'Chapter'} {page.chapterNumeral}</p>
            <h2 className="mt-1 text-lg font-bold text-white">{de ? page.titleDe : page.titleEn}</h2>
            <p className="mt-1 text-sm text-[#c7bdcd]">{de ? page.victoryTitleDe : page.victoryTitleEn}</p>
            {adventure.commissions[page.id]?.completedOn && (
              <p className="mt-2 text-sm text-[#d1c4db]">{CAMP_QUESTS[page.id].routes[adventure.commissions[page.id]!.route].result[de ? 0 : 1]}</p>
            )}
            <form className="mt-4" onSubmit={(event) => {
              event.preventDefault();
              onSave(page.id, String(new FormData(event.currentTarget).get('memory') ?? ''));
            }}>
              <label className="block text-xs font-semibold text-[#e3bf81]">{de ? 'Deine Erinnerung' : 'Your memory'}
                <textarea name="memory" rows={3} maxLength={360} defaultValue={adventure.memories[page.id] ?? ''}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#151218] p-3 text-base text-white" />
              </label>
              <button type="submit" className={`${ACTION} mt-2`}>{de ? 'Erinnerung speichern' : 'Save memory'}</button>
              {adventure.memories[page.id] && (
                <span className="ml-2 text-[11px] text-[#aaa0b2]" role="status">{de ? 'Erinnerung im Album' : 'Memory in album'}</span>
              )}
            </form>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 p-3">
            <button type="button" className={ACTION} aria-label={de ? 'Vorherige Seite' : 'Previous page'} disabled={pageIndex === 0} onClick={() => setIndex(pageIndex - 1)}><ChevronLeft className="h-4 w-4" /></button>
            <span className="text-xs text-[#e3bf81]">{pageIndex + 1} / {chapters.length}</span>
            <button type="button" className={ACTION} aria-label={de ? 'Nächste Seite' : 'Next page'} disabled={pageIndex + 1 >= chapters.length} onClick={() => setIndex(pageIndex + 1)}><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      ) : (
        <div className="p-6 text-center">
          <BookOpen aria-hidden="true" className="mx-auto h-7 w-7 text-[#e3bf81]" />
          <h2 className="mt-2 font-bold text-white">{de ? 'Dein Reisealbum' : 'Your Travel Album'}</h2>
          <p className="mt-1 text-sm text-[#c7bdcd]">{de ? 'Deine erste Seite erscheint nach dem Abschluss eines Kartenkapitels.' : 'Your first page appears after completing a map chapter.'}</p>
        </div>
      )}
    </section>
  );
}
