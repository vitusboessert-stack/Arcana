import {useView} from './viewMemory';
import {inferDomain} from '../engine/game';
import { habitStatus } from '../engine/habitHistory';
import { HeaderSlot } from './HeaderSlot';
import { ActivityHistory } from './ActivityHistory';
import { useState, useRef } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { FilledIcon, type FilledIconName } from './FilledIcon';
import { type LifeDomain, LIFE_DOMAINS, SKILL_TREE_NODES, type HeroSave } from '../types/arcana';
import {
  allocateSkillXp,
  computeAnalytics,
  DOMAIN_XP_PER_LEVEL,
  shiftDate,
  today,
} from '../engine/game';
import './growth.css';

const NODE_ICONS: Record<string, FilledIconName> = {
  'know-1': 'magic',
  'know-2': 'bolt',
  'know-3': 'scroll',
  'str-1': 'weights',
  'str-2': 'blade',
  'str-3': 'flame',
  'disc-1': 'coins',
  'disc-2': 'shield',
  'disc-3': 'crown',
  'mind-1': 'feather',
  'mind-2': 'eye',
  'mind-3': 'heart',
};

const branches = {
  Knowledge: { name: 'Wissen', color: '#a6bfdf', icon: 'journal' },
  Strength: { name: 'Stärke', color: '#e69c85', icon: 'weights' },
  Discipline: { name: 'Disziplin', color: '#e2c086', icon: 'bullseye' },
  Mindfulness: { name: 'Achtsamkeit', color: '#95c7ab', icon: 'leaf' },
} as const;

export function SkillTreeSection({
  openTask,
  save,
  back,
  update,
  onUnlockNode,
}: {
  save: HeroSave;
  openTask:(task:HeroSave['habits'][number]|HeroSave['todos'][number])=>void;
  back: () => void;
  update: (fn: (s: HeroSave) => void) => void;
  onUnlockNode: (id: string) => void;
}) {
  const [domain, setDomain] = useView<LifeDomain | null>('GrowthAnalyticsViewsdomain',null);
  const [training, train] = useView('GrowthAnalyticsViewstraining',false);
  const linked=[...save.habits,...save.todos.filter(i=>!i.done)].filter(i=>(i.domain??inferDomain(i.title))===domain)
  const [choosing, choose] = useState(false);
  const [direction, slide] = useState(0);
  const start = useRef<{ clientX: number; clientY: number } | null>(null);
  const t = (en: string, de: string) => (save.language === 'de' ? de : en);
  const { domainLevel, domainXp, waitingXp, unlockedNodes, skillPoints } = save.skillTree;
  const cap = DOMAIN_XP_PER_LEVEL;
  const source = t(
    'Earn 1 XP to assign for each completed habit or to-do.',
    'Jedes erledigte Habit oder To-do bringt 1 frei verteilbaren XP.',
  );
  function open(next: LifeDomain | null, dir: number) {
    slide(dir);
    setDomain(next);
    train(false);
    choose(false);
  }
  function row(d: LifeDomain) {
    const { icon, color, name } = branches[d];
    const lvl = domainLevel[d],
      xp = domainXp[d];
    if (domain) {
      const unlocked = SKILL_TREE_NODES.filter(
        (n) => n.domain === d && unlockedNodes.includes(n.id),
      ).length;
      return (
        <div className="mastery-overview" style={{ '--tone': color } as React.CSSProperties}>
          <div className="mastery-row">
            <span>
              <FilledIcon name={icon} size={29} />
            </span>
            <div>
              <small>{t('Skill group', 'Skillgruppe')}</small>
              <h2>{t(d, name)}</h2>
              <small>
                {unlocked} / 3 {t('bonuses unlocked', 'Boni aktiv')}
              </small>
            </div>
            <div className="mastery-level">
              Level<b>{lvl}</b>
            </div>
          </div>
          <div className="mastery-bar">
            <div style={{ width: (xp / cap) * 100 + '%' }} />
          </div>
          <small>
            <span>
              {cap - xp} XP {t('to level', 'bis Level')} {lvl + 1}
            </span>
            <span>{(lvl - 1) * cap + xp} XP</span>
          </small>
        </div>
      );
    }
    return (
      <div className="mastery-row" style={{ '--tone': color } as React.CSSProperties}>
        <span>
          <FilledIcon name={icon} size={23} />
        </span>
        <div>
          <h2>{t(d, name)}</h2>
          <div className="mastery-bar">
            <div style={{ width: (xp / cap) * 100 + '%' }} />
          </div>
          <small>
            {cap - xp} XP {t('to level', 'bis Level')} {lvl + 1}
          </small>
        </div>
        <div className="mastery-level">
          Level<b>{lvl}</b>
        </div>
      </div>
    );
  }
  const amount = domain ? Math.min(waitingXp, cap - domainXp[domain]) : 0;
  return (
    <div
      className="realm-section mastery"
      onTouchStart={(e) => {
        start.current = e.touches[0];
      }}
      onTouchEnd={(e) => {
        const a = start.current,
          b = e.changedTouches[0];
        start.current = null;
        if (!a || !b || !domain) return;
        const dx = b.clientX - a.clientX;
        if (Math.abs(dx) < 55 || Math.abs(dx) < 1.5 * Math.abs(b.clientY - a.clientY)) return;
        if (dx > 0) open(null, -1);
        else open(LIFE_DOMAINS[(LIFE_DOMAINS.indexOf(domain) + 1) % LIFE_DOMAINS.length], 1);
      }}
    >
      <HeaderSlot pinned className="mb-6">
        <div className="page-top-bar flex items-center gap-3">
          <button
            type="button"
            onClick={() => (domain ? open(null, -1) : back())}
            aria-label={t('Back', 'Zurück')}
            className="section-trigger ui-icon-control ui-touch grid shrink-0 place-items-center"
          >
            <FilledIcon name="chevron" />
          </button>
          <h1 className="text-xl font-semibold">
            {domain ? t('Skill Details', 'Skilldetails') : t('Skills', 'Fähigkeiten')}
          </h1>
        </div>
      </HeaderSlot>
      <div key={domain ?? 'home'} className="mastery-page" data-dir={direction}>
        {!domain ? (
          <>
            <section>
              <div className="mastery-total">
                {t('Total level', 'Gesamtlevel')}
                <b>{LIFE_DOMAINS.reduce((n, d) => n + domainLevel[d], 0)}</b>
                {t('Across 4 skills', 'In 4 Fähigkeiten')}
              </div>
              <div className="mastery-bank">
                <span className="mastery-spark">
                  <FilledIcon name="magic" size={20} />
                </span>
                <div>
                  <strong>
                    {waitingXp} XP {t('waiting', 'verfügbar')}
                  </strong>
                  <small>{source}</small>
                </div>
                <button disabled={!waitingXp} aria-pressed={choosing} onClick={() => choose(!choosing)}>
                  {choosing ? t('Cancel', 'Abbrechen') : t('Choose', 'Wählen')}
                </button>
              </div>
            </section>
            <h3>
              {choosing ? t('Choose a skill', 'Fähigkeit wählen') : t('Skill groups', 'Skillgruppen')}
              <small>
                {skillPoints} {t('skill points', 'Talentpunkte')}
              </small>
            </h3>
            <section>
              {LIFE_DOMAINS.map((d) => (
                <button key={d} className="mastery-choice" onClick={() => open(d, 1)}>
                  {row(d)}
                  {choosing && (
                    <span className="mastery-preview">
                      +{Math.min(waitingXp, cap - domainXp[d])} XP{' '}
                      <FilledIcon name="chevron" className="rotate-180" size={16} />
                    </span>
                  )}
                </button>
              ))}
            </section>
          </>
        ) : (
          <>
            <section>
              {row(domain)}
              <div className="mastery-bank">
                <span className="mastery-spark">
                  <FilledIcon name="magic" size={20} />
                </span>
                <div>
                  <strong>
                    {waitingXp} XP {t('waiting', 'verfügbar')}
                  </strong>
                  <small>
                    {amount ? t('Extra XP stays available.', 'Übrige XP bleiben erhalten.') : source}
                  </small>
                </div>
                <button disabled={!amount} onClick={() => update((s) => allocateSkillXp(s, domain))}>
                  {amount === cap - domainXp[domain]
                    ? t('Level up', 'Aufsteigen')
                    : t('Apply', 'Einsetzen')}{' '}
                  · {amount} XP
                </button>
              </div>
            </section>
            <div className="mastery-tabs">
              {[t('Details', 'Details'), t('How to train', 'Trainieren')].map((label, i) => (
                <button key={label} aria-pressed={training === !!i} onClick={() => train(!!i)}>
                  {label}
                </button>
              ))}
            </div>
            {training ? (
              <section className="mastery-copy">
                <p>{source}</p>
                <h3>{t('Your training','Dein Training')}</h3>
                {!linked.length&&<p>{t('No linked tasks yet. Choose this skill when editing a habit or to-do.','Noch keine Aufgaben. Wähle diesen Skill beim Bearbeiten eines Habits oder To-dos.')}</p>}
                {linked.map(i=>
                  <button type="button" className="arc-link" key={i.id} onClick={()=>openTask(i)}>{i.title}<small>{'kind' in i?'Habit':'To-do'} ›</small></button>)}
                <p>
                  {t(
                    'Link a task from this group to a focus session. Finishing it earns skill XP directly. Ancient shrines also grant XP based on their region.',
                    'Verknüpfe eine Aufgabe dieser Gruppe mit einer Fokus-Sitzung. Abgeschlossene Sitzungen geben direkt Skill-XP. Alte Schreine vergeben je nach Region ebenfalls XP.',
                  )}
                </p>
              </section>
            ) : (
              <>
                <h3>
                  {t('Bonuses', 'Boni')}
                  <small>
                    {skillPoints} {t('skill points', 'Talentpunkte')}
                  </small>
                </h3>
                <section>
                  {SKILL_TREE_NODES.filter((n) => n.domain === domain).map((n) => {
                    const glyph = NODE_ICONS[n.id],
                      owned = unlockedNodes.includes(n.id),
                      locked = n.requires && !unlockedNodes.includes(n.requires);
                    return (
                      <div key={n.id} className="mastery-bank">
                        <span style={{ color: branches[domain].color }}>
                          <FilledIcon name={glyph} />
                        </span>
                        <div>
                          <strong>{n.name}</strong>
                          <small>{n.effect}</small>
                        </div>
                        {owned ? (
                          <span role="img" aria-label={t('Unlocked', 'Freigeschaltet')}>
                            <FilledIcon name="check" />
                          </span>
                        ) : locked ? (
                          <span
                            role="img"
                            aria-label={t(
                              'Unlock the previous tier first',
                              'Zuerst vorige Stufe freischalten',
                            )}
                          >
                            <FilledIcon name="lock" size={17} />
                          </span>
                        ) : (
                          <button disabled={skillPoints < n.cost} onClick={() => onUnlockNode(n.id)}>
                            {t('Unlock', 'Freischalten')} · {n.cost} SP
                          </button>
                        )}
                      </div>
                    );
                  })}
                </section>
                <h3>{t('About', 'Info')}</h3>
                <section className="mastery-copy">
                  <p>
                    {
                      {
                        Knowledge: t(
                          'Knowledge bonuses increase quest XP and restore mana when you check off habits.',
                          'Wissensboni erhöhen Quest-XP und geben bei erledigten Habits Mana zurück.',
                        ),
                        Strength: t(
                          'Strength bonuses increase boss damage and power up special attacks.',
                          'Stärkeboni erhöhen den Schaden gegen Bosse und verstärken Spezialangriffe.',
                        ),
                        Discipline: t(
                          'Discipline bonuses increase gold rewards and reduce damage from missed habits.',
                          'Disziplinboni erhöhen Goldbelohnungen und verringern Schaden durch verpasste Habits.',
                        ),
                        Mindfulness: t(
                          'Mindfulness bonuses help you recover health and soften the cost of slips.',
                          'Achtsamkeitsboni helfen bei der Heilung und mildern die Folgen von Rückfällen.',
                        ),
                      }[domain]
                    }
                  </p>
                  <p>
                    {t(
                      'Every 40 XP raises this skill by one level and earns one skill point (SP). Spend points on bonuses in any group, starting with the first tier.',
                      'Je 40 XP steigst du ein Level auf und erhältst einen Talentpunkt (SP). Schalte damit in jeder Gruppe Boni der Reihe nach frei.',
                    )}
                  </p>
                </section>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
type AnalyticsPeriod = 'week' | 'month';

export function AnalyticsPeriodSwitch({
  period,
  onChange,
  language,
}: {
  period: AnalyticsPeriod;
  onChange: (period: AnalyticsPeriod) => void;
  language: HeroSave['language'];
}) {
  const de = language === 'de';
  return (
    <div
      className="ml-auto flex shrink-0 gap-1 whitespace-nowrap rounded-full border border-white/10 bg-[var(--surface-panel)] p-1"
      role="group"
      aria-label={de ? 'Zeitraum' : 'Date range'}
    >
      {(['week', 'month'] as const).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          aria-pressed={period === option}
          className={`min-h-8 rounded-full px-2 py-1 text-[11px] font-semibold sm:px-3 sm:text-xs ${period === option ? 'bg-white text-[#151319]' : 'text-[#b9b2c2] hover:text-white'}`}
        >
          {option === 'week' ? (de ? '7 Tage' : '7 Days') : de ? '30 Tage' : '30 Days'}
        </button>
      ))}
    </div>
  );
}

type HabitProps = { save: HeroSave; onOpenHabit: (habit: HeroSave['habits'][number]) => void };
export function AnalyticsSection({
  save,
  period,
  onOpenHabit,
}: HabitProps & { period: AnalyticsPeriod }) {
  const report = computeAnalytics(save, period);

  const de = save.language === 'de';
  const locale = de ? 'de-DE' : 'en-US';
  const dateLabel = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const days = report.dailyCompletions;
  const active = days.filter(({ count }) => count > 0).length;
  const difference = active - report.previousActiveDays;
  const peak = Math.max(1, ...days.map(({ count }) => count));
  const localDate = (date: string) => new Date(`${date}T12:00:00`);

  return (
    <div className="space-y-4">
      <section
        className="analytics-summary"
        aria-label={de ? 'Aktivitätsübersicht' : 'Activity overview'}
      >
        <p className="analytics-range">
          {dateLabel.formatRange(localDate(days[0].date), localDate(days.at(-1)!.date))}
        </p>
        <h2>
          {de
            ? `An ${active} von ${days.length} Tagen aktiv`
            : `Active ${active} of the last ${days.length} days`}
        </h2>
        <p className="analytics-comparison">
          {difference === 0 ? (
            de ? (
              'Gleich viele aktive Tage wie zuvor'
            ) : (
              'Same number of active days as the previous period'
            )
          ) : (
            <>
              <strong>
                {de
                  ? `${Math.abs(difference)} ${Math.abs(difference) === 1 ? 'Tag' : 'Tage'} ${difference > 0 ? 'mehr' : 'weniger'}`
                  : `${difference > 0 ? 'Up' : 'Down'} ${Math.abs(difference)} ${Math.abs(difference) === 1 ? 'day' : 'days'}`}
              </strong>{' '}
              {de ? 'als im vorherigen Zeitraum' : 'from the previous period'}
            </>
          )}
        </p>
        <h3>{de ? 'Abschlüsse pro Tag' : 'Completions per day'}</h3>
        <div className={`analytics-days ${period === 'month' ? 'analytics-month' : ''}`}>
          {days.map(({ date, count }, index) => {
            const day = localDate(date);
            const label = `${dateLabel.format(day)} · ${count}`;
            return (
              <div key={date} className="analytics-day" aria-label={label} title={label}>
                <span className="analytics-track">
                  <span style={{ height: `${(count / peak) * 100}%` }} />
                </span>
                {(period === 'week' || index % 5 === 0) && (
                  <span>{period === 'week' ? weekday.format(day) : day.getDate()}</span>
                )}
              </div>
            );
          })}
        </div>
        <dl>
          <div>
            <dt>{de ? 'Erhaltene XP' : 'XP earned'}</dt>
            <dd>{report.xpEarned.toLocaleString(locale)}</dd>
          </div>
          <div>
            <dt>{de ? 'Abschlüsse' : 'Completions'}</dt>
            <dd>{report.totalCompleted.toLocaleString(locale)}</dd>
          </div>
          <div>
            <dt>{de ? 'Fokusminuten' : 'Focus minutes'}</dt>
            <dd>{report.focusMinutes.toLocaleString(locale)}</dd>
          </div>
        </dl>
      </section>
      <ActivityHistory save={save} />
      <HabitConsistency save={save} onOpenHabit={onOpenHabit} />
    </div>
  );
}

function HabitConsistency({ save, onOpenHabit }: HabitProps) {
  const de = save.language === 'de';
  const [all, showAll] = useView('GrowthAnalyticsViewsall',false);
  const end = today();
  const dates = Array.from({ length: 28 }, (_, i) => shiftDate(end, i - 27));
  const rows = save.habits
    .map((h) => {
      const scheduled = dates
        .map((date) => ({ date, state: habitStatus(save, h, date, end) }))
        .filter(({ state }) => state !== 'off' && state !== 'skip');
      const due = scheduled.filter(({ state }) => state !== 'open' && state !== 'snooze').length;
      const hits = scheduled.map(({ state }) => state === 'active');
      const count = hits.filter(Boolean).length;
      return { h, scheduled, hits, count, due, rate: due ? count / due : 0 };
    })
    .filter((row) => row.hits.length)
    .sort((a, b) => b.rate - a.rate || b.count - a.count);
  return (
    <section className="consistency">
      <header>
        <h2>{de ? 'Regelmäßigkeit' : 'Habit consistency'}</h2>
        {de ? 'Letzte 4 Wochen' : 'Last 4 weeks'}
      </header>
      {!rows.length && (
        <p>{de ? 'Keine geplanten Tage in diesem Zeitraum.' : 'No scheduled days in this period.'}</p>
      )}
      {rows.slice(0, all ? rows.length : 4).map(({ h, hits, scheduled, count, due, rate }, i) => (
        <button type="button" className="habit-report" key={h.id} onClick={() => onOpenHabit(h)}>
          <div>
            <strong>{h.title}</strong>
            {i === 0 && count > 0 && rows.length > 1 && <em>{de ? 'Konstanteste' : 'Steadiest'}</em>}
            <b>{due ? Math.round(rate * 100) + '%' : '—'}</b>
            <ChevronRight size={16} />
          </div>
          <div aria-hidden="true">
            {hits.map((hit, j) => (
              <i
                key={scheduled[j].date}
                data-state={h.kind === 'bad' ? scheduled[j].state : undefined}
                data-hit={hit}
              />
            ))}
          </div>
          {de ? `${count} von ${due} geplanten Tagen` : `${count} of ${due} scheduled days`}
        </button>
      ))}
      {rows.length > 4 && (
        <button type="button" aria-expanded={all} onClick={() => showAll(!all)}>
          {all
            ? de
              ? 'Weniger anzeigen'
              : 'Show less'
            : de
              ? `Alle ${rows.length} anzeigen`
              : `Show all ${rows.length} habits`}
          <ChevronDown size={18} />
        </button>
      )}
    </section>
  );
}
