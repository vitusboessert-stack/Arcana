import React from 'react';

export type RewardKind =
  | 'xp'
  | 'gold'
  | 'dmg'
  | 'sp'
  | 'hp'
  | 'mp'
  | 'rankxp';

const KIND_LABELS: Record<RewardKind, string> = {
  xp: 'XP',
  gold: 'Gold',
  dmg: 'DMG',
  sp: 'SP',
  hp: 'HP',
  mp: 'MP',
  rankxp: 'Rank XP',
};

export function RewardIcon({
  kind,
  className = 'h-3.5 w-3.5',
  title,
}: {
  kind: RewardKind;
  className?: string;
  title?: string;
}) {
  const label = title ?? KIND_LABELS[kind];

  switch (kind) {
    case 'xp':
      return (
        <svg
          className={`inline-block shrink-0 align-middle ${className}`}
          viewBox="0 0 24 24"
          fill="none"
          role="img"
          aria-label={label}
        >
          <title>{label}</title>
          <path
            d="M12 2.1L14.9 9.1L21.9 12L14.9 14.9L12 21.9L9.1 14.9L2.1 12L9.1 9.1L12 2.1Z"
            fill="#f0b23a"
            stroke="#78460b"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M12 3.8L14 10L20.2 12L14 14L12 20.2L10 14L3.8 12L10 10L12 3.8Z"
            fill="#ffe587"
            fillOpacity="0.82"
          />
          <circle cx="12" cy="12" r="2.2" fill="#fffbeb" />
        </svg>
      );

    case 'gold':
      return (
        <svg
          className={`inline-block shrink-0 align-middle ${className}`}
          viewBox="0 0 24 24"
          fill="none"
          role="img"
          aria-label={label}
        >
          <title>{label}</title>
          <circle cx="12" cy="12" r="9.4" fill="#d99a1e" stroke="#6b3e07" strokeWidth="1.4" />
          <circle cx="12" cy="12" r="7.2" fill="#fde047" />
          <circle cx="12" cy="12" r="5.3" stroke="#ca8a04" strokeWidth="1.2" fill="#facc15" />
          <rect x="10.9" y="8.2" width="2.2" height="7.6" rx="1" fill="#fef08a" />
          <path d="M7.4 7.8C8.6 6.4 10.3 5.7 12 5.7" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    case 'dmg':
      return (
        <svg
          className={`inline-block shrink-0 align-middle ${className}`}
          viewBox="0 0 24 24"
          fill="none"
          role="img"
          aria-label={label}
        >
          <title>{label}</title>
          <path
            d="M19.8 3.2L14.2 4.6L7.4 11.4L12.6 16.6L19.4 9.8L20.8 4.2L19.8 3.2Z"
            fill="#fb923c"
            stroke="#7c2d12"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M19.4 4.2L14.7 5.5L8.6 11.6L10.6 13.6L18.4 5.8L19.4 4.2Z" fill="#fed7aa" />
          <path
            d="M5.6 10.8L13.2 18.4"
            stroke="#fde047"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M8.8 15.2L4.2 19.8"
            stroke="#9a3412"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="4.1" cy="19.9" r="1.5" fill="#fde047" stroke="#7c2d12" strokeWidth="0.9" />
        </svg>
      );

    case 'sp':
      return (
        <svg
          className={`inline-block shrink-0 align-middle ${className}`}
          viewBox="0 0 24 24"
          fill="none"
          role="img"
          aria-label={label}
        >
          <title>{label}</title>
          <polygon
            points="12,2.2 20.5,9.2 17,21 7,21 3.5,9.2"
            fill="#8b5cf6"
            stroke="#3b0764"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <polygon points="12,2.2 17,9.2 12,18.8 7,9.2" fill="#5eead4" fillOpacity="0.88" />
          <polygon points="12,2.2 12,18.8 7,9.2" fill="#ccfbf1" fillOpacity="0.65" />
        </svg>
      );

    case 'hp':
      return (
        <svg
          className={`inline-block shrink-0 align-middle ${className}`}
          viewBox="0 0 24 24"
          fill="none"
          role="img"
          aria-label={label}
        >
          <title>{label}</title>
          <path
            d="M12 20.6L4.2 12.8C2.4 10.9 2.4 7.7 4.4 5.8C6.3 4 9.3 4.1 11.1 6L12 7L12.9 6C14.7 4.1 17.7 4 19.6 5.8C21.6 7.7 21.6 10.9 19.8 12.8L12 20.6Z"
            fill="#eb4d63"
            stroke="#7f1d2d"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M12 7L12 18.2L5.6 11.8C4.6 10.7 4.6 8.8 5.7 7.7C6.8 6.6 8.6 6.6 9.8 7.7L12 7Z"
            fill="#ff9e92"
            fillOpacity="0.45"
          />
        </svg>
      );

    case 'mp':
      return (
        <svg
          className={`inline-block shrink-0 align-middle ${className}`}
          viewBox="0 0 24 24"
          fill="none"
          role="img"
          aria-label={label}
        >
          <title>{label}</title>
          <path
            d="M12 2.4L19.2 12L12 21.6L4.8 12L12 2.4Z"
            fill="#4c8be0"
            stroke="#1e3a8a"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path d="M12 2.4L12 21.6L4.8 12L12 2.4Z" fill="#93e2ff" fillOpacity="0.55" />
        </svg>
      );

    case 'rankxp':
      return (
        <svg
          className={`inline-block shrink-0 align-middle ${className}`}
          viewBox="0 0 24 24"
          fill="none"
          role="img"
          aria-label={label}
        >
          <title>{label}</title>
          <path
            d="M12 2.2L19.6 5.6V11.8C19.6 16.5 16.3 20.1 12 21.8C7.7 20.1 4.4 16.5 4.4 11.8V5.6L12 2.2Z"
            fill="#9333ea"
            stroke="#4c1d95"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M12 6.4L13.7 10.3L17.6 12L13.7 13.7L12 17.6L10.3 13.7L6.4 12L10.3 10.3L12 6.4Z"
            fill="#fde047"
          />
        </svg>
      );
  }
}

export function RewardValue({
  kind,
  value,
  prefix = '',
  suffix = '',
  className = '',
  iconClassName = 'h-3.5 w-3.5',
  title,
}: {
  kind: RewardKind;
  value: string | number;
  prefix?: string;
  suffix?: string;
  className?: string;
  iconClassName?: string;
  title?: string;
}) {
  return (
    <span
      title={title ?? `${prefix}${value}${suffix} ${KIND_LABELS[kind]}`}
      className={`font-mono-num inline-flex items-center gap-[3px] whitespace-nowrap align-middle ${className}`}
    >
      <span>
        {prefix}
        {value}
      </span>
      <RewardIcon kind={kind} className={iconClassName} title={KIND_LABELS[kind]} />
      {suffix ? <span>{suffix}</span> : null}
    </span>
  );
}

export interface RewardChipItem {
  kind: RewardKind;
  value: string | number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function RewardList({
  items,
  separator = '·',
  className = '',
  iconClassName = 'h-3.5 w-3.5',
}: {
  items: RewardChipItem[];
  separator?: string;
  className?: string;
  iconClassName?: string;
}) {
  if (items.length === 0) return null;
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 align-middle ${className}`}>
      {items.map((item, idx) => (
        <React.Fragment key={`${item.kind}-${idx}`}>
          {idx > 0 && separator ? <span className="opacity-65">{separator}</span> : null}
          <RewardValue
            kind={item.kind}
            value={item.value}
            prefix={item.prefix}
            suffix={item.suffix}
            className={item.className}
            iconClassName={iconClassName}
          />
        </React.Fragment>
      ))}
    </span>
  );
}

const REWARD_TOKEN_REGEX =
  /([+\-−]?(?:\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)[%×x]?)(?:\s*)(Boss\s*DMG|Boss-Schaden|Rank\s*XP|Rang-XP|Bonus-EXP|Bonus\s*EXP|Gold|DMG|XP|EXP|HP|MP|SP)\b|([+\-−]?(?:\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?))G\b/g;

function mapUnitToKind(rawUnit: string): RewardKind | null {
  const u = rawUnit.trim().toLowerCase().replace(/\s+/g, ' ');
  if (u === 'rank xp' || u === 'rang-xp') return 'rankxp';
  if (u === 'xp' || u === 'exp' || u === 'bonus exp' || u === 'bonus-exp') return 'xp';
  if (u === 'gold' || u === 'g') return 'gold';
  if (u === 'dmg' || u === 'boss dmg' || u === 'boss-schaden') return 'dmg';
  if (u === 'sp') return 'sp';
  if (u === 'hp') return 'hp';
  if (u === 'mp') return 'mp';
  return null;
}

export function FormattedRewardText({
  text,
  iconClassName = 'h-3.5 w-3.5',
}: {
  text: string;
  iconClassName?: string;
}) {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(REWARD_TOKEN_REGEX.source, 'g');
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const numVal = match[1] ?? match[3];
    const unitRaw = match[2] ?? 'G';
    const kind = mapUnitToKind(unitRaw);

    if (kind && numVal) {
      nodes.push(
        <RewardValue
          key={`rt-${keyIdx++}`}
          kind={kind}
          value={numVal}
          iconClassName={iconClassName}
        />
      );
    } else {
      nodes.push(match[0]);
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <span className="inline align-middle">{nodes}</span>;
}

const DOMAIN_COLORS: Record<'Knowledge' | 'Strength' | 'Discipline' | 'Mindfulness', string> = {
  Knowledge: '#60a5fa',
  Strength: '#f87171',
  Discipline: '#fbbf24',
  Mindfulness: '#5ce09e',
};

// Small silhouettes with a light facet and a shaded edge for task rows.
const taskSkillArt = {
  Knowledge: (
    <>
      <rect x="3" y="2" width="18" height="20" rx="3"/>
      <path fill="#122947" opacity=".42" d="M7 2v16h14v4H6q-3 0-3-3V5q0-3 4-3Z"/>
      <path fill="#f6ddb0" d="M7 18h13v2H7a1 1 0 0 1 0-2Zm7-13 1.5 4 3.5 1.5-3.5 1.5-1.5 4-1.5-4L9 10.5 12.5 9Z"/>
    </>
  ),
  Strength: (
    <>
      <path d="m6 13 11-11 5-1-1 5-11 11Z"/>
      <path fill="#fff" opacity=".45" d="m6 13 11-11 5-1L8 15Z"/>
      <path fill="#8c4037" d="m2 20 6-7 3 3-7 6Z"/>
      <path fill="#edba77" d="m3 12 2-2 9 9-2 2Z"/>
      <circle cx="3.5" cy="20.5" r="2.5"/>
    </>
  ),
  Discipline: (
    <>
      <path d="M5 3h14c0 6-2 7-5 9 3 2 5 4 5 9H5c0-5 2-7 5-9-3-2-5-3-5-9Z"/>
      <path fill="#673b19" opacity=".65" d="M7 5h10l-1 3H8Zm0 14q1-4 5-6 4 2 5 6l-5-3Z"/>
      <path fill="#ffe19c" d="M4 1h16v3H4Zm0 19h16v3H4Z"/>
    </>
  ),
  Mindfulness: (
    <>
      <path d="M12 19Q4 12 12 1q8 11 0 18Z"/>
      <path fill="#fff" opacity=".4" d="M12 1v14Q7 10 12 1Z"/>
      <path d="M1 9q8 1 11 11Q2 20 1 9Zm22 0q-8 1-11 11 10 0 11-11Z"/>
      <path opacity=".65" d="M1 18q5 0 11 3 6-3 11-3-11 10-22 0Z"/>
    </>
  ),
};

export function SkillGlyph({domain,size}:{domain:keyof typeof taskSkillArt;size?:number}) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill={DOMAIN_COLORS[domain]} aria-hidden="true">
    {taskSkillArt[domain]}
  </svg>;
}

export function TaskSkillIcon({domain,label}:{domain:keyof typeof taskSkillArt;label:string}) {
  return (
    <span data-domain-icon title={label} aria-label={label}
      className="inline-flex shrink-0 items-center justify-center align-middle"
      style={{color:DOMAIN_COLORS[domain]}}>
      <SkillGlyph domain={domain}/>
    </span>
  );
}

export function DomainBadgeIcon({
  domain,
  label,
  className = '',
}: {
  domain: 'Knowledge' | 'Strength' | 'Discipline' | 'Mindfulness';
  label: string;
  className?: string;
}) {
  const color = DOMAIN_COLORS[domain];

  return (
    <span
      data-domain-icon
      title={label}
      aria-label={label}
      style={{
        backgroundColor: `${color}1a`,
        borderColor: `${color}38`,
        color,
      }}
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border align-middle ${className}`}
    >
      {domain === 'Knowledge' && (
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
          <path
            d="M3.2 4.5C3.2 3.9 3.7 3.5 4.3 3.6C6.4 3.9 8.4 4.7 10 5.9C11.6 4.7 13.6 3.9 15.7 3.6C16.3 3.5 16.8 3.9 16.8 4.5V14.8C16.8 15.3 16.4 15.7 15.9 15.8C13.8 16.1 11.7 16.8 10 17.8C8.3 16.8 6.2 16.1 4.1 15.8C3.6 15.7 3.2 15.3 3.2 14.8V4.5Z"
            fill="currentColor"
            fillOpacity="1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M10 6V17.4" stroke="#19191f" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )}
      {domain === 'Strength' && (
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
          <path
            d="M15.8 3.2L12.1 4.2L6.6 9.7L10.3 13.4L15.8 7.9L16.8 4.2L15.8 3.2Z"
            fill="currentColor"
            fillOpacity="1"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M5.2 9.4L10.6 14.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M7.6 12.4L3.8 16.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
      {domain === 'Discipline' && (
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
          <path
            d="M5.5 3.2H14.5M5.5 16.8H14.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M6.4 3.6C6.4 6.6 8.3 8.4 10 10C8.3 11.6 6.4 13.4 6.4 16.4H13.6C13.6 13.4 11.7 11.6 10 10C11.7 8.4 13.6 6.6 13.6 3.6H6.4Z"
            fill="currentColor"
            fillOpacity="1"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {domain === 'Mindfulness' && (
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
          <path
            d="M10 3.2C12 6 12.6 8.8 10 13.2C7.4 8.8 8 6 10 3.2Z"
            fill="currentColor"
            fillOpacity="1"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M3.6 9.6C6.4 9 8.6 10.6 10 14.2C6.4 14.6 4.2 12.8 3.6 9.6Z"
            fill="currentColor"
            fillOpacity="1"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M16.4 9.6C13.6 9 11.4 10.6 10 14.2C13.6 14.6 15.8 12.8 16.4 9.6Z"
            fill="currentColor"
            fillOpacity="1"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M5.5 16.4H14.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}

