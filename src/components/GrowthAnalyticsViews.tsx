import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Coins,
  Crown,
  Dumbbell,
  Eye,
  Flame,
  Heart,
  Lock,
  ScrollText,
  Shield,
  Sparkles,
  Sword,
  Wind,
  Zap,
} from 'lucide-react';
import { LIFE_DOMAINS, SKILL_TREE_NODES, type HeroSave } from '../types/arcana';
import { computeAnalytics, DOMAIN_XP_PER_LEVEL, isHabitDue, shiftDate, today } from '../engine/game';
import './growth.css';

const NODE_ICONS: Record<string, typeof Sparkles> = {
  'know-1': Sparkles,
  'know-2': Zap,
  'know-3': ScrollText,
  'str-1': Dumbbell,
  'str-2': Sword,
  'str-3': Flame,
  'disc-1': Coins,
  'disc-2': Shield,
  'disc-3': Crown,
  'mind-1': Wind,
  'mind-2': Eye,
  'mind-3': Heart,
};

const branches = {
  Knowledge: { name: 'Wissen', color: '#a6bfdf', x: -1, y: -1 },
  Strength: { name: 'Stärke', color: '#e69c85', x: 1, y: -1 },
  Discipline: { name: 'Disziplin', color: '#e2c086', x: -1, y: 1 },
  Mindfulness: { name: 'Achtsamkeit', color: '#95c7ab', x: 1, y: 1 },
};

export function SkillTreeSection({
  save,
  onUnlockNode,
}: {
  save: HeroSave;
  onUnlockNode: (id: string) => void;
}) {
  const de = save.language === 'de';
  const { skillPoints, unlockedNodes, domainLevel, domainXp } = save.skillTree;
  const has = (id: string) => unlockedNodes.includes(id);
  const [selected, select] = useState(
    () =>
      SKILL_TREE_NODES.find((n) => !has(n.id) && (!n.requires || has(n.requires))) ??
      SKILL_TREE_NODES[0],
  );
  const prerequisite = SKILL_TREE_NODES.find((n) => n.id === selected.requires && !has(n.id));
  const branch = branches[selected.domain];
  const Icon = NODE_ICONS[selected.id];
  return (
    <section className="talents">
      <header>
        <span>
          {unlockedNodes.length} / {SKILL_TREE_NODES.length} {de ? 'freigeschaltet' : 'unlocked'}
        </span>
        <strong>
          <Sparkles size={15} />
          {skillPoints} {de ? 'Talentpunkte' : 'Skill points'}
        </strong>
      </header>
      <div className="talent-map">
        <svg viewBox="0 0 360 320" preserveAspectRatio="none" aria-hidden="true">
          <g fill="none" stroke="#393442">
            <circle cx="180" cy="160" r="74" />
            <circle cx="180" cy="160" r="120" strokeDasharray="2 6" />
            {LIFE_DOMAINS.map((domain) => {
              const { x, y, color } = branches[domain];
              return (
                <path
                  key={domain}
                  transform={`translate(180 160) scale(${x} ${y})`}
                  stroke={color}
                  opacity=".55"
                  strokeWidth="2"
                  d="M0 0 Q32 0 48 36 T108 56 Q143 54 144 98"
                />
              );
            })}
          </g>
          <path
            fill="#c7adda"
            d="M180 132Q184 156 205 160Q184 164 180 188Q176 164 155 160Q176 156 180 132"
          />
        </svg>
        {SKILL_TREE_NODES.map((n) => {
          const { x, y, color } = branches[n.domain];
          const Glyph = NODE_ICONS[n.id];
          const locked = n.requires && !has(n.requires);
          return (
            <button
              type="button"
              key={n.id}
              aria-label={n.name}
              aria-pressed={selected.id === n.id}
              style={{
                left: 50 + (x * [0, 48, 108, 144][n.tier]) / 3.6 + '%',
                top: 50 + (y * [0, 36, 56, 98][n.tier]) / 3.2 + '%',
                color: locked ? '#98919f' : color,
              }}
              onClick={() => select(n)}
            >
              <Glyph size={20} />
              {has(n.id) ? <Check size={13} /> : locked ? <Lock size={12} /> : null}
            </button>
          );
        })}
        {LIFE_DOMAINS.map((domain) => {
          const { x, y, color, name } = branches[domain];
          return (
            <div
              key={domain}
              style={{ color, [x < 0 ? 'left' : 'right']: '5%', [y < 0 ? 'top' : 'bottom']: '3%' }}
            >
              {de ? name : domain} · Lv. {domainLevel[domain] || 1}
              <small>
                {domainXp[domain] || 0}/{DOMAIN_XP_PER_LEVEL} XP
              </small>
            </div>
          );
        })}
      </div>
      <article aria-live="polite">
        <div style={{ color: branch.color }}>
          <Icon size={17} /> {de ? branch.name : selected.domain} · {de ? 'Stufe' : 'Tier'}{' '}
          {selected.tier}
        </div>
        <h2>{selected.name}</h2>
        <p>{selected.effect}</p>
        <button
          type="button"
          disabled={has(selected.id) || !!prerequisite || skillPoints < selected.cost}
          onClick={() => onUnlockNode(selected.id)}
        >
          {has(selected.id)
            ? de
              ? 'Freigeschaltet'
              : 'Unlocked'
            : prerequisite
              ? (de ? 'Benötigt ' : 'Requires ') + prerequisite.name
              : (de ? 'Freischalten' : 'Unlock') + ' · ' + selected.cost + ' SP'}
        </button>
      </article>
    </section>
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
      className="ml-auto flex shrink-0 gap-1 whitespace-nowrap rounded-full border border-white/10 bg-[#18181b] p-1"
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

export function AnalyticsSection({ save, period }: { save: HeroSave; period: AnalyticsPeriod }) {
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
      <HabitConsistency save={save} />
    </div>
  );
}

function HabitConsistency({ save }: { save: HeroSave }) {
  const de = save.language === 'de';
  const [all, showAll] = useState(false);
  const end = today();
  const dates = Array.from({ length: 28 }, (_, i) => shiftDate(end, i - 27));
  const rows = save.habits
    .map((h) => {
      const scheduled = dates.filter((date) => isHabitDue(h, date));
      const hits = scheduled.map((date) =>
        h.kind === 'good' ? h.doneDates.includes(date) : !h.slips.includes(date),
      );
      const count = hits.filter(Boolean).length;
      return { h, scheduled, hits, count, rate: hits.length ? count / hits.length : 0 };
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
      {rows.slice(0, all ? rows.length : 4).map(({ h, hits, scheduled, count, rate }, i) => (
        <details key={h.id}>
          <summary>
            <div>
              <strong>{h.title}</strong>
              {i === 0 && count > 0 && rows.length > 1 && <em>{de ? 'Konstanteste' : 'Steadiest'}</em>}
              <b>{Math.round(rate * 100)}%</b>
              <ChevronRight size={16} />
            </div>
            <div aria-hidden="true">
              {hits.map((hit, j) => (
                <i key={scheduled[j]} data-hit={hit} />
              ))}
            </div>
            {de
              ? `${count} von ${hits.length} geplanten Tagen`
              : `${count} of ${hits.length} scheduled days`}
          </summary>
          <ul>
            {scheduled.map((date, j) => (
              <li key={date}>
                {new Date(date + 'T12:00:00').toLocaleDateString(de ? 'de-DE' : 'en-US', {
                  day: 'numeric',
                  month: 'short',
                  weekday: 'short',
                })}
                <span>
                  {h.kind === 'bad'
                    ? hits[j]
                      ? de
                        ? 'Ohne Rückfall'
                        : 'Clean'
                      : de
                        ? 'Rückfall'
                        : 'Slip'
                    : hits[j]
                      ? de
                        ? 'Erledigt'
                        : 'Done'
                      : date === end
                        ? de
                          ? 'Offen'
                          : 'Pending'
                        : de
                          ? 'Verpasst'
                          : 'Missed'}
                </span>
              </li>
            ))}
          </ul>
        </details>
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
