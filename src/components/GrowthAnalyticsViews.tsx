import { MerlinDialogue } from './MerlinDialogue';
import weeklyLaurelCrown from '../assets/scenes/weekly-laurel-crown.png';
import { useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Coins,
  Crown,
  Dumbbell,
  Eye,
  Flame,
  Heart,
  Leaf,
  Lock,
  ScrollText,
  Shield,
  Sparkles,
  Sword,
  Target,
  Wind,
  Zap,
} from 'lucide-react';
import weeklyQuest from '../assets/scenes/weekly-quest.png';
import weeklyTrophy from '../assets/scenes/weekly-trophy.png';
import weeklyHealth from '../assets/scenes/weekly-health.png';
import weeklyRaid from '../assets/scenes/weekly-raid.png';
import {
  DOMAIN_META,
  LIFE_DOMAINS,
  SKILL_TREE_NODES,
  WEEKLY_BOSSES,
  type HeroSave,
  type LifeDomain,
} from '../types/arcana';
import {
  computeAnalytics,
  DOMAIN_XP_PER_LEVEL,
  getIsoWeekKey,
  getMerlinWeeklyInsight,
  getWeeklyReviewSummary,
  inferDomain,
  isSunday,
  today,
} from '../engine/game';
import { BossSprite, MerlinAvatar } from './PixelSprite';
import { buildHeroSpriteLayers } from '../sprites/heroSprite';
import { mixHex } from '../sprites/PixelGrid';
import { RewardList, RewardValue } from './RewardIcons';

const DOMAIN_ICONS: Record<LifeDomain, typeof BookOpen> = {
  Knowledge: BookOpen,
  Strength: Dumbbell,
  Discipline: Target,
  Mindfulness: Leaf,
};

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

function SvgTalentGlyph({
  nodeId,
  x,
  y,
  color,
}: {
  nodeId: string;
  x: number;
  y: number;
  color: string;
}) {
  if (nodeId === 'know-1') {
    return (
      <path
        d={`M ${x} ${y - 6} L ${x + 1.8} ${y - 1.8} L ${x + 6} ${y} L ${x + 1.8} ${y + 1.8} L ${x} ${y + 6} L ${x - 1.8} ${y + 1.8} L ${x - 6} ${y} L ${x - 1.8} ${y - 1.8} Z`}
        fill={color}
      />
    );
  }
  if (nodeId === 'know-2') {
    return (
      <path
        d={`M ${x + 1} ${y - 6} L ${x - 4} ${y + 1} L ${x} ${y + 1} L ${x - 1} ${y + 6} L ${x + 4} ${y - 1} L ${x} ${y - 1} Z`}
        fill={color}
      />
    );
  }
  if (nodeId === 'know-3') {
    return (
      <g fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${x - 6} ${y - 4} Q ${x - 3} ${y - 5} ${x} ${y - 3} Q ${x + 3} ${y - 5} ${x + 6} ${y - 4} V ${y + 4} Q ${x + 3} ${y + 2} ${x} ${y + 4} Q ${x - 3} ${y + 2} ${x - 6} ${y + 4} Z`} />
        <line x1={x} y1={y - 3} x2={x} y2={y + 4} />
      </g>
    );
  }
  if (nodeId === 'str-1') {
    return (
      <g fill={color}>
        <rect x={x - 6} y={y - 3} width={2.5} height={6} rx={0.8} />
        <rect x={x + 3.5} y={y - 3} width={2.5} height={6} rx={0.8} />
        <rect x={x - 3.5} y={y - 1} width={7} height={2} />
      </g>
    );
  }
  if (nodeId === 'str-2') {
    return (
      <g stroke={color} strokeWidth="1.7" strokeLinecap="round">
        <line x1={x - 5} y1={y + 5} x2={x + 5} y2={y - 5} />
        <line x1={x - 4} y1={y + 1} x2={x - 1} y2={y + 4} />
      </g>
    );
  }
  if (nodeId === 'str-3') {
    return (
      <path
        d={`M ${x} ${y - 6} C ${x + 4} ${y - 2} ${x + 5} ${y + 2} ${x + 2} ${y + 5} C ${x + 1} ${y + 6} ${x - 2} ${y + 6} ${x - 3} ${y + 4} C ${x - 5} ${y + 2} ${x - 4} ${y - 2} ${x} ${y - 6} Z`}
        fill={color}
      />
    );
  }
  if (nodeId === 'disc-1') {
    return (
      <g>
        <circle cx={x} cy={y} r="5" fill="none" stroke={color} strokeWidth="1.7" />
        <line x1={x} y1={y - 2.5} x2={x} y2={y + 2.5} stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      </g>
    );
  }
  if (nodeId === 'disc-2') {
    return (
      <path
        d={`M ${x} ${y - 5.5} L ${x + 5} ${y - 3.5} V ${y + 0.5} C ${x + 5} ${y + 3.5} ${x + 2.5} ${y + 5.2} ${x} ${y + 6} C ${x - 2.5} ${y + 5.2} ${x - 5} ${y + 3.5} ${x - 5} ${y + 0.5} V ${y - 3.5} Z`}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    );
  }
  if (nodeId === 'disc-3') {
    return (
      <path
        d={`M ${x - 5.5} ${y + 3.5} L ${x - 5.5} ${y - 2} L ${x - 2.5} ${y + 0.5} L ${x} ${y - 4.5} L ${x + 2.5} ${y + 0.5} L ${x + 5.5} ${y - 2} L ${x + 5.5} ${y + 3.5} Z`}
        fill={color}
      />
    );
  }
  if (nodeId === 'mind-1') {
    return (
      <path
        d={`M ${x - 4} ${y + 4} C ${x - 4} ${y - 2} ${x + 1} ${y - 5} ${x + 5} ${y - 5} C ${x + 5} ${y - 1} ${x + 2} ${y + 4} ${x - 4} ${y + 4} Z`}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    );
  }
  if (nodeId === 'mind-2') {
    return (
      <g>
        <path
          d={`M ${x - 6} ${y} Q ${x} ${y - 5} ${x + 6} ${y} Q ${x} ${y + 5} ${x - 6} ${y} Z`}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
        <circle cx={x} cy={y} r="2" fill={color} />
      </g>
    );
  }
  return (
    <path
      d={`M ${x} ${y + 5} C ${x - 5.5} ${y + 1.5} ${x - 6} ${y - 3.5} ${x - 2.8} ${y - 4.5} C ${x - 1} ${y - 5} ${x} ${y - 3.2} ${x} ${y - 3.2} C ${x} ${y - 3.2} ${x + 1} ${y - 5} ${x + 2.8} ${y - 4.5} C ${x + 6} ${y - 3.5} ${x + 5.5} ${y + 1.5} ${x} ${y + 5} Z`}
      fill={color}
    />
  );
}

export function SkillTreeSection({
  save,
  onUnlockNode,
}: {
  save: HeroSave;
  onUnlockNode: (nodeId: string) => void;
}) {
  const unlockedSet = new Set(save.skillTree.unlockedNodes);
  const [selectedId, setSelectedId] = useState<string>(() => {
    const firstUnlockable = SKILL_TREE_NODES.find(
      (n) => !unlockedSet.has(n.id) && (!n.requires || unlockedSet.has(n.requires))
    );
    return firstUnlockable?.id || SKILL_TREE_NODES[0].id;
  });

  const heroLayers = useMemo(
    () =>
      buildHeroSpriteLayers({
        avatar: save.avatar,
        className: save.className,
        equipped: save.equipped,
        costume: save.costume,
        costumeMode: save.costumeMode,
        activeCosmetics: save.activeCosmetics,
        showGear: true,
        includeBackground: false,
      }),
    [save.avatar, save.className, save.equipped, save.costume, save.costumeMode, save.activeCosmetics]
  );

  const selectedNode = SKILL_TREE_NODES.find((n) => n.id === selectedId) || SKILL_TREE_NODES[0];
  const selectedUnlocked = unlockedSet.has(selectedNode.id);
  const selectedReqMet = !selectedNode.requires || unlockedSet.has(selectedNode.requires);
  const selectedCanAfford = save.skillTree.skillPoints >= selectedNode.cost;
  const selectedMeta = DOMAIN_META[selectedNode.domain];
  const SelectedIcon = NODE_ICONS[selectedNode.id] || Sparkles;

  const center = { x: 200, y: 140 };
  const nodeCoords: Record<string, { x: number; y: number }> = {
    'know-1': { x: 142, y: 108 },
    'know-2': { x: 96, y: 74 },
    'know-3': { x: 52, y: 44 },
    'str-1': { x: 258, y: 108 },
    'str-2': { x: 304, y: 74 },
    'str-3': { x: 348, y: 44 },
    'disc-1': { x: 142, y: 172 },
    'disc-2': { x: 96, y: 206 },
    'disc-3': { x: 52, y: 236 },
    'mind-1': { x: 258, y: 172 },
    'mind-2': { x: 304, y: 206 },
    'mind-3': { x: 348, y: 236 },
  };

  // Creative curved Bezier path builder between parent & child nodes
  const buildConstellationPath = (
    p1: { x: number; y: number },
    p2: { x: number; y: number },
    domain: LifeDomain
  ) => {
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const bend = domain === 'Knowledge' || domain === 'Mindfulness' ? -10 : 10;
    return `M ${p1.x} ${p1.y} Q ${mx} ${my + bend} ${p2.x} ${p2.y}`;
  };

  return (
    <div className="space-y-4">
      {/* Creative Constellation Skill Tree Canvas with Hero Avatar Core */}
      <div className="ui-card-radius border border-white/[0.07] bg-[#18181b] p-3">
        <svg
          viewBox="0 0 400 280"
          className="h-auto w-full select-none rounded-xl bg-[#111114]"
          aria-label="ARCANA Interactive Skill Tree"
        >
          <defs>
            <clipPath id="skill-hero-clip">
              <circle cx="200" cy="140" r="25" />
            </clipPath>
            <radialGradient id="skill-core-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
              <stop offset="70%" stopColor="rgba(255,255,255,0.02)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
          </defs>

          {/* Subtle Constellation Halo & Orbital Rings */}
          <circle cx="200" cy="140" r="122" fill="url(#skill-core-glow)" />
          <circle cx="200" cy="140" r="62" fill="none" stroke="#222227" strokeWidth="1" />
          <circle
            cx="200"
            cy="140"
            r="102"
            fill="none"
            stroke="#1e1e23"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
          <circle cx="200" cy="140" r="142" fill="none" stroke="#18181c" strokeWidth="1" />

          {/* Tiny Ambient Starlight Dots */}
          {[
            [42, 114], [358, 114], [42, 166], [358, 166], [200, 32], [200, 248],
            [128, 36], [272, 36], [128, 244], [272, 244],
          ].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 1.2 : 0.9} fill="#3f3f48" />
          ))}

          {/* Safe-Margin Corner Domain Labels */}
          <text x="16" y="20" fill="#60a5fa" fontSize="8.5" fontWeight="700" letterSpacing="0.06em">
            KNOWLEDGE
          </text>
          <text x="384" y="20" textAnchor="end" fill="#f87171" fontSize="8.5" fontWeight="700" letterSpacing="0.06em">
            STRENGTH
          </text>
          <text x="16" y="266" fill="#fbbf24" fontSize="8.5" fontWeight="700" letterSpacing="0.06em">
            DISCIPLINE
          </text>
          <text x="384" y="266" textAnchor="end" fill="#30d158" fontSize="8.5" fontWeight="700" letterSpacing="0.06em">
            MINDFULNESS
          </text>

          {/* Curved Constellation Branch Connections */}
          {SKILL_TREE_NODES.map((node) => {
            const p1 = node.requires ? nodeCoords[node.requires] : center;
            const p2 = nodeCoords[node.id];
            const isUnlocked = unlockedSet.has(node.id);
            const canUnlockNow =
              !isUnlocked &&
              (!node.requires || unlockedSet.has(node.requires)) &&
              save.skillTree.skillPoints >= node.cost;
            const dColor = DOMAIN_META[node.domain].color;
            const pathD = buildConstellationPath(p1, p2, node.domain);

            return (
              <g key={`edge-${node.id}`}>
                {isUnlocked && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={dColor}
                    strokeWidth={5}
                    opacity={0.18}
                    strokeLinecap="round"
                  />
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke={isUnlocked ? dColor : canUnlockNow ? '#9898a6' : '#2a2a30'}
                  strokeWidth={isUnlocked ? 2.2 : 1.5}
                  strokeDasharray={isUnlocked ? 'none' : '3.5 3.5'}
                  strokeLinecap="round"
                  opacity={isUnlocked ? 0.95 : canUnlockNow ? 0.85 : 0.7}
                />
              </g>
            );
          })}

          {/* Central Hero Avatar Medallion (Replaces Star) */}
          <g>
            <circle cx="200" cy="140" r="29" fill="none" stroke="#2c2c33" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="200" cy="140" r="26" fill="#232329" stroke="#63636e" strokeWidth="1.8" />
            <g clipPath="url(#skill-hero-clip)" className="pixel-svg">
              <g transform="translate(176, 114) scale(1)">
                <g dangerouslySetInnerHTML={{ __html: heroLayers.charRects }} />
                {heroLayers.wispRects && (
                  <g dangerouslySetInnerHTML={{ __html: heroLayers.wispRects }} />
                )}
              </g>
            </g>
            {/* Subtle SP Counter Tag Anchored Below Avatar */}
            <rect
              x="182"
              y="162"
              width="36"
              height="12"
              rx="6"
              fill="#18181b"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
            <g transform="translate(200, 168)">
              <text
                x="-4.5"
                y="2.5"
                textAnchor="middle"
                fill="#f5f5f7"
                fontSize="7"
                fontWeight="700"
              >
                {save.skillTree.skillPoints}
              </text>
              <polygon
                points="4,-3.8 7.5,-0.5 6,4.2 2,4.2 0.5,-0.5"
                fill="#5eead4"
                stroke="#3b0764"
                strokeWidth="0.6"
              />
            </g>
          </g>

          {/* Icon Talent Nodes */}
          {SKILL_TREE_NODES.map((node) => {
            const pos = nodeCoords[node.id];
            const isUnlocked = unlockedSet.has(node.id);
            const reqMet = !node.requires || unlockedSet.has(node.requires);
            const ready = !isUnlocked && reqMet && save.skillTree.skillPoints >= node.cost;
            const isSelected = selectedId === node.id;
            const dColor = DOMAIN_META[node.domain].color;
            const glyphColor = isUnlocked ? '#111114' : reqMet ? dColor : '#5c5c66';

            return (
              <g
                key={node.id}
                onClick={() => setSelectedId(node.id)}
                className="cursor-pointer"
              >
                {isUnlocked && (
                  <rect
                    x={pos.x - 16}
                    y={pos.y - 16}
                    width="32"
                    height="32"
                    rx="10"
                    fill={dColor}
                    opacity="0.18"
                  />
                )}
                {isSelected && (
                  <rect
                    x={pos.x - 18}
                    y={pos.y - 18}
                    width="36"
                    height="36"
                    rx="11"
                    fill="none"
                    stroke="#f5f5f7"
                    strokeWidth="1.6"
                  />
                )}
                <rect
                  x={pos.x - 14}
                  y={pos.y - 14}
                  width="28"
                  height="28"
                  rx="8.5"
                  fill={isUnlocked ? dColor : reqMet ? '#1d1d22' : '#141418'}
                  stroke={isUnlocked ? '#ffffff' : ready ? dColor : reqMet ? dColor : '#2c2c33'}
                  strokeWidth={ready ? '1.8' : '1.4'}
                />
                <SvgTalentGlyph nodeId={node.id} x={pos.x} y={pos.y} color={glyphColor} />

                {/* Corner Check or Tier Number */}
                <circle
                  cx={pos.x + 12}
                  cy={pos.y - 12}
                  r="5.5"
                  fill={isUnlocked ? '#30d158' : '#1b1b20'}
                  stroke={isUnlocked ? '#111114' : '#35353d'}
                  strokeWidth="1"
                />
                <text
                  x={pos.x + 12}
                  y={pos.y - 9.5}
                  textAnchor="middle"
                  fill={isUnlocked ? '#111114' : '#a1a1aa'}
                  fontSize="6.5"
                  fontWeight="800"
                >
                  {isUnlocked ? '✓' : node.tier}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Minimalist Selected Talent Inspector */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#202024] px-3.5 py-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
              style={{ backgroundColor: `${selectedMeta.color}1e`, color: selectedMeta.color }}
            >
              <SelectedIcon className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#f5f5f7]">
                {selectedNode.name}{' '}
                <span className="font-mono-num text-[11px] font-medium text-[#8e8e93]">
                  · Tier {selectedNode.tier}
                </span>
              </p>
              <p className="truncate text-xs text-[#8e8e93]">{selectedNode.effect}</p>
            </div>
          </div>

          {selectedUnlocked ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#192f22] px-3 py-1.5 text-xs font-semibold text-[#30d158]">
              <Check className="h-3.5 w-3.5" />
              Active
            </span>
          ) : !selectedReqMet ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2a2a30] px-3 py-1.5 text-xs font-medium text-[#8e8e93]">
              <Lock className="h-3.5 w-3.5" />
              Tier {selectedNode.tier - 1}
            </span>
          ) : (
            <button
              type="button"
              disabled={!selectedCanAfford}
              onClick={() => onUnlockNode(selectedNode.id)}
              className="font-mono-num min-h-[36px] shrink-0 rounded-full bg-[#f5f5f7] px-4 py-1.5 text-xs font-semibold text-[#111114] transition hover:bg-white disabled:bg-[#2c2c32] disabled:text-[#6e6e76]"
            >
              Unlock · <RewardValue kind="sp" value={selectedNode.cost} iconClassName="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Minimalist 4-Domain Talent Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {LIFE_DOMAINS.map((domain) => {
          const meta = DOMAIN_META[domain];
          const DomainIcon = DOMAIN_ICONS[domain];
          const lvl = save.skillTree.domainLevel[domain] || 1;
          const xp = save.skillTree.domainXp[domain] || 0;
          const pct = Math.min(100, (xp / DOMAIN_XP_PER_LEVEL) * 100);
          const nodes = SKILL_TREE_NODES.filter((n) => n.domain === domain).sort(
            (a, b) => a.tier - b.tier
          );

          return (
            <div key={domain} className="ui-card-radius border border-white/[0.07] bg-[#18181b] ui-card-padding">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
                    style={{ backgroundColor: `${meta.color}1c`, color: meta.color }}
                  >
                    <DomainIcon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#f5f5f7]">{domain}</h3>
                </div>
                <span className="font-mono-num text-xs font-medium text-[#8e8e93]">
                  Lv. {lvl} · {xp}/{DOMAIN_XP_PER_LEVEL}
                </span>
              </div>

              <div className="my-3 h-1.5 w-full overflow-hidden rounded-full bg-[#111114]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: meta.color }}
                />
              </div>

              <div className="space-y-1.5">
                {nodes.map((node) => {
                  const NodeIcon = NODE_ICONS[node.id] || Sparkles;
                  const isUnlocked = unlockedSet.has(node.id);
                  const reqMet = !node.requires || unlockedSet.has(node.requires);
                  const canAfford = save.skillTree.skillPoints >= node.cost;
                  return (
                    <div
                      key={node.id}
                      onClick={() => setSelectedId(node.id)}
                      className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 transition-colors ${
                        isUnlocked
                          ? 'bg-[#17261e]'
                          : selectedId === node.id
                            ? 'bg-[#26262b]'
                            : 'bg-[#202024] hover:bg-[#25252a]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                          style={{
                            backgroundColor: isUnlocked ? `${meta.color}24` : '#141418',
                            color: isUnlocked || reqMet ? meta.color : '#5c5c66',
                          }}
                        >
                          <NodeIcon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#f5f5f7]">{node.name}</p>
                          <p className="truncate text-[11px] text-[#8e8e93]">{node.effect}</p>
                        </div>
                      </div>

                      {isUnlocked ? (
                        <Check className="h-4 w-4 shrink-0 text-[#30d158]" />
                      ) : !reqMet ? (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#5c5c66]" />
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUnlockNode(node.id);
                          }}
                          className="font-mono-num shrink-0 rounded-full bg-[#f5f5f7] px-2.5 py-1 text-[11px] font-semibold text-[#111114] hover:bg-white disabled:bg-[#2a2a30] disabled:text-[#636369]"
                        >
                          <RewardValue kind="sp" value={node.cost} iconClassName="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toLocalIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildHeatmapMatrix(weeksCount = 20): {
  columns: { dates: string[]; monthLabel: string | null }[];
  todayStr: string;
} {
  const todayStr = today();
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  // Monday-first index: Mon=0 .. Sun=6
  const dayOfWeek = (now.getDay() + 6) % 7;
  const currentMonday = new Date(now);
  currentMonday.setDate(now.getDate() - dayOfWeek);

  const startMonday = new Date(currentMonday);
  startMonday.setDate(currentMonday.getDate() - (weeksCount - 1) * 7);

  const columns: { dates: string[]; monthLabel: string | null }[] = [];
  let lastLabeledCol = -3;
  let prevMonth = -1;

  for (let w = 0; w < weeksCount; w++) {
    const colDates: string[] = [];
    let labelMonth: number | null = null;
    for (let r = 0; r < 7; r++) {
      const cell = new Date(startMonday);
      cell.setDate(startMonday.getDate() + w * 7 + r);
      colDates.push(toLocalIso(cell));
      if (cell.getDate() === 1) {
        labelMonth = cell.getMonth();
      }
    }
    const firstDate = new Date(startMonday);
    firstDate.setDate(startMonday.getDate() + w * 7);
    const firstMonth = firstDate.getMonth();
    if (w === 0) {
      labelMonth = firstMonth;
    } else if (labelMonth === null && firstMonth !== prevMonth) {
      labelMonth = firstMonth;
    }
    prevMonth = firstMonth;

    let monthLabel: string | null = null;
    if (labelMonth !== null && w - lastLabeledCol >= 2) {
      monthLabel = SHORT_MONTHS[labelMonth];
      lastLabeledCol = w;
    }
    columns.push({ dates: colDates, monthLabel });
  }

  return { columns, todayStr };
}

type AnalyticsPeriod = 'week' | 'month';

export function AnalyticsPeriodSwitch({ period, onChange, language }: {
  period: AnalyticsPeriod;
  onChange: (period: AnalyticsPeriod) => void;
  language: HeroSave['language'];
}) {
  const de = language === 'de';
  return (
    <div className="ml-auto flex shrink-0 gap-0.5 whitespace-nowrap rounded-full border border-white/10 bg-[#18181b] p-1" role="group" aria-label={de ? 'Zeitraum' : 'Date range'}>
      {(['week', 'month'] as const).map((option) => (
        <button key={option} type="button" onClick={() => onChange(option)} aria-pressed={period === option}
          className={`min-h-8 rounded-full px-2 py-1 text-[11px] font-semibold sm:px-3 sm:text-xs ${period === option ? 'bg-white text-[#151319]' : 'text-[#b9b2c2] hover:text-white'}`}>
          {option === 'week' ? (de ? '7 Tage' : '7 Days') : (de ? '30 Tage' : '30 Days')}
        </button>
      ))}
    </div>
  );
}

export function AnalyticsSection({ save, period }: { save: HeroSave; period: AnalyticsPeriod }) {
  const report = computeAnalytics(save, period);
  const { columns, todayStr } = useMemo(() => buildHeatmapMatrix(20), []);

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
      <section className="analytics-summary" aria-label={de ? 'Aktivitätsübersicht' : 'Activity overview'}>
        <p className="analytics-range">{dateLabel.formatRange(localDate(days[0].date), localDate(days.at(-1)!.date))}</p>
        <h2>{de ? `An ${active} von ${days.length} Tagen aktiv` : `Active ${active} of the last ${days.length} days`}</h2>
        <p className="analytics-comparison">{difference === 0
          ? (de ? 'Gleich viele aktive Tage wie zuvor' : 'Same number of active days as the previous period')
          : <><strong>{de ? `${Math.abs(difference)} ${Math.abs(difference) === 1 ? 'Tag' : 'Tage'} ${difference > 0 ? 'mehr' : 'weniger'}` : `${difference > 0 ? 'Up' : 'Down'} ${Math.abs(difference)} ${Math.abs(difference) === 1 ? 'day' : 'days'}`}</strong> {de ? 'als im vorherigen Zeitraum' : 'from the previous period'}</>}</p>
        <h3>{de ? 'Abschlüsse pro Tag' : 'Completions per day'}</h3>
        <div className={`analytics-days ${period === 'month' ? 'analytics-month' : ''}`}>
          {days.map(({ date, count }, index) => {
            const day = localDate(date);
            const label = `${dateLabel.format(day)} · ${count}`;
            return <div key={date} className="analytics-day" aria-label={label} title={label}>
              <span className="analytics-track"><span style={{ height: `${count / peak * 100}%` }} /></span>
              {(period === 'week' || index % 5 === 0) && <span>{period === 'week' ? weekday.format(day) : day.getDate()}</span>}
            </div>;
          })}
        </div>
        <dl>
          <div><dt>{de ? 'Erhaltene XP' : 'XP earned'}</dt><dd>{report.xpEarned.toLocaleString(locale)}</dd></div>
          <div><dt>{de ? 'Abschlüsse' : 'Completions'}</dt><dd>{report.totalCompleted.toLocaleString(locale)}</dd></div>
          <div><dt>{de ? 'Fokusminuten' : 'Focus minutes'}</dt><dd>{report.focusMinutes.toLocaleString(locale)}</dd></div>
        </dl>
      </section>

      {/* Per-Habit Consistency Heatmaps */}
      <div className="space-y-3">
        {save.habits.length > 0 ? (
          save.habits.map((habit) => {
            const domain = habit.domain || inferDomain(habit.title);
            const meta = DOMAIN_META[domain];
            const DomainIcon = DOMAIN_ICONS[domain];
            const isBad = habit.kind === 'bad';
            const accent = isBad ? '#ff453a' : meta.color;
            const doneSet = new Set(habit.doneDates);
            const slipSet = new Set(habit.slips);
            const emptyTint = mixHex('#1e1e24', accent, 0.13);
            const cardBg = mixHex('#16161a', accent, 0.04);

            return (
              <div
                key={habit.id}
                style={{ backgroundColor: cardBg }}
                className="rounded-[24px] border border-white/[0.08] p-4 sm:p-5"
              >
                {/* Card Header: Domain Icon + Habit Title */}
                <div className="mb-3.5 flex items-center gap-3">
                  <div
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                    style={{ backgroundColor: `${accent}20`, color: accent }}
                  >
                    <DomainIcon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[15px] font-semibold text-[#f5f5f7]">
                      {habit.title}
                    </h3>
                    <p className="font-mono-num text-[11px] text-[#8e8e93]">
                      {isBad
                        ? `${habit.slips.length} slips · Avoid`
                        : `Streak ${habit.streak}d · ${habit.doneDates.length} check-offs`}
                    </p>
                  </div>
                </div>

                {/* Multi-Month Contribution Heatmap Matrix */}
                <div className="flex gap-2">
                  {/* Weekday Labels Column (aligned with rows 0..6, showing Tue/Thu/Sat) */}
                  <div className="flex shrink-0 flex-col pt-5">
                    <div className="grid flex-1 grid-rows-7 gap-[3px] text-[10px] leading-none text-[#8e8e93]">
                      <span />
                      <span className="flex items-center">Tue</span>
                      <span />
                      <span className="flex items-center">Thu</span>
                      <span />
                      <span className="flex items-center">Sat</span>
                      <span />
                    </div>
                  </div>

                  {/* 20-Week Grid */}
                  <div className="min-w-0 flex-1">
                    {/* Month Labels Row */}
                    <div className="mb-1.5 grid grid-cols-20 gap-[3px]">
                      {columns.map((col, idx) => (
                        <div key={idx} className="relative h-3.5">
                          {col.monthLabel && (
                            <span className="absolute top-0 left-0 whitespace-nowrap text-[10px] font-medium text-[#8e8e93]">
                              {col.monthLabel}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* 20 Columns × 7 Rows */}
                    <div className="grid grid-cols-20 gap-[3px]">
                      {columns.map((col, colIdx) => (
                        <div key={colIdx} className="grid grid-rows-7 gap-[3px]">
                          {col.dates.map((dateStr) => {
                            const isFuture = dateStr > todayStr;
                            const isToday = dateStr === todayStr;
                            if (isFuture) {
                              return <div key={dateStr} className="aspect-square rounded-[3px] opacity-0" />;
                            }
                            let cellColor = emptyTint;
                            let stateLabel = 'Missed';
                            if (isBad) {
                              if (slipSet.has(dateStr)) {
                                cellColor = '#ff453a';
                                stateLabel = 'Slip';
                              } else if (dateStr >= habit.createdDate) {
                                cellColor = mixHex('#1e1e24', '#30d158', 0.4);
                                stateLabel = 'Clean';
                              }
                            } else if (doneSet.has(dateStr)) {
                              cellColor = accent;
                              stateLabel = 'Done';
                            }

                            return (
                              <div
                                key={dateStr}
                                title={`${dateStr}: ${stateLabel}`}
                                style={{ backgroundColor: cellColor }}
                                className={`aspect-square rounded-[3px] transition-colors ${
                                  isToday ? 'ring-[1.5px] ring-white' : ''
                                }`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="ui-card-radius border border-dashed border-white/[0.08] bg-[#18181b] p-6 text-center text-xs text-[#8e8e93]">
            Create a habit first to see its multi-month consistency heatmap here.
          </div>
        )}
      </div>


    </div>
  );
}

export function WeeklyReviewSection({
  save,
  onEvaluateBoss,
  onSaveReview,
}: {
  save: HeroSave;
  onEvaluateBoss: () => void;
  onSaveReview: (goals: string[]) => void;
}) {
  const de = save.language === 'de';
  const summary = getWeeklyReviewSummary(save);
  const merlinInsight = getMerlinWeeklyInsight(save, save.language || 'en');
  const [insightOpen, setInsightOpen] = useState(false);
  const weeklyReflections = Object.entries(save.campPlanning?.reflections ?? {})
    .filter(([date]) => getIsoWeekKey(date) === getIsoWeekKey())
    .sort(([a], [b]) => b.localeCompare(a));
  const sundayEditable = isSunday();
  const [goals, setGoals] = useState(() => Array.from({ length: 3 }, (_, index) => summary.currentGoals[index] ?? ''));

  const bossTemplate = WEEKLY_BOSSES[save.weeklyBoss.bossIndex % WEEKLY_BOSSES.length];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!sundayEditable) return;
    onSaveReview(goals);
  };

  const metrics = [
    { id: 'quests', icon: weeklyQuest, label: de ? 'Quests erledigt' : 'Quests Done', value: summary.questsDone, color: '#b188e8', cloth: '#412863' },
    { id: 'rate', icon: weeklyTrophy, label: de ? 'Erfolgsquote' : 'Success Rate', value: `${summary.successRate}%`, color: '#ffc876', cloth: '#68401f' },
    { id: 'hp', icon: weeklyHealth, label: de ? 'HP verloren' : 'HP Lost', value: summary.hpLost, color: '#f88380', cloth: '#631f35' },
    { id: 'boss', icon: weeklyRaid, label: de ? 'Boss-Schaden' : 'Boss DMG', value: summary.bossDmg, color: '#91a5ff', cloth: '#293567' },
  ] as const;

  return (
    <div className="weekly-castle space-y-4 ui-card-radius border border-[#62496b]/50 p-2.5 sm:p-5">
      <div className="flex flex-wrap justify-around gap-2 rounded-xl border border-white/10 bg-[#1a1523] px-3 py-2 text-xs text-[#e2d5ee]">
        <span>{de ? 'Vollständig' : 'Full habits'} · <strong>{summary.fullHabitsDone}</strong></span>
        <span>{de ? 'Minimalziele' : 'Minimum goals'} · <strong>{summary.minimalDone}</strong></span>
      </div>
      <section aria-label={de ? 'Wochenbilanz' : 'Weekly Summary'}>
        <div className="weekly-heraldry">
          <img src={weeklyLaurelCrown} alt="" className="weekly-laurel-crown" />
          <h2 className="weekly-heading">
            <span>{de ? 'Wochenbilanz' : 'Weekly Summary'}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono-num font-medium text-[#ecd1a3]">{summary.weekKey}</span>
          </h2>
        </div>
        <dl className="relative -mt-2 mx-2 grid grid-cols-4 gap-1 sm:mx-5 sm:gap-3">
          {metrics.map((metric) => (
            <div key={metric.id} className="weekly-pennant" title={metric.label} style={{
              '--pennant-color': metric.color, '--pennant-cloth': metric.cloth,
            } as React.CSSProperties}>
              <span className="weekly-pennant-rod" aria-hidden="true" />
              <div className="weekly-pennant-cloth">
                <img src={metric.icon} alt="" className="pixel-svg h-7 w-7 sm:h-9 sm:w-9" />
                <dt className="sr-only">{metric.label}</dt>
                <dd className="font-mono-num text-center text-sm font-bold text-white min-[375px]:text-lg sm:text-xl">{metric.value.toLocaleString()}</dd>
                {metric.id === 'rate' && <span className="font-mono-num text-[10px] text-[#ffdfb4]">{summary.goodDone}/{summary.goodDue}</span>}
              </div>
            </div>
          ))}
        </dl>
        {summary.alreadyReviewed && (
          <span className="mt-3 inline-flex items-center gap-1 rounded bg-[#181421] px-2 py-1 text-xs font-semibold text-[#9ce7b0]">
            <Award className="h-4 w-4" />
            {de ? 'Diese Woche bewertet' : 'Reviewed This Week'}
          </span>
        )}

        {summary.bossNeedsEvaluation && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#fb923c]/30 bg-[#231d19] p-3.5">
            <div className="flex items-center gap-2.5 text-xs">
              <BossSprite wins={save.weeklyBoss.bossIndex} art={bossTemplate.art} name={bossTemplate.name} glow={false} className="h-9 w-12 shrink-0" />
              <span className="text-[#ffe8d6]">
                <strong>{bossTemplate.name}</strong> {de ? 'ist bereit für die Wochenauswertung!' : 'is ready for weekly evaluation!'}
              </span>
            </div>
            <button
              type="button"
              onClick={onEvaluateBoss}
              className="min-h-[38px] rounded-full bg-[#fb923c] px-4 py-1.5 text-xs font-semibold text-[#1a0d05] hover:bg-[#fda85c]"
            >
              {de ? 'Boss-Belohnung abholen' : 'Claim Boss Reward'}
            </button>
          </div>
        )}
      </section>

      <details onToggle={(event) => setInsightOpen(event.currentTarget.open)} className="weekly-insight group mx-1 border border-[#9573b5]/55 bg-[#21192eee]">
        <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-2 [&::-webkit-details-marker]:hidden">
          <MerlinAvatar includeBackground={false} classNameWrapper="h-14 w-10 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-[#d3b8f5]">{de ? 'Merlins Wochen-Analyse' : "Merlin's Insight"}</span>
            <span className="mt-1 block text-sm font-semibold text-white">{merlinInsight.headline}</span>
            {merlinInsight.hasData && merlinInsight.weakestDayName && (
              <span className="font-mono-num block text-xs text-[#eaca98]">{merlinInsight.weakestDayName} · {merlinInsight.weakestDayRate}%</span>
            )}
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#d3b8f5] transition-transform group-open:rotate-90" aria-hidden="true" />
        </summary>
        {insightOpen && <MerlinDialogue text={`${merlinInsight.analysis} ${merlinInsight.actionTip}`}
          emphasis={merlinInsight.weakestDayName || (save.language === 'de' ? "1–2 Gewohnheiten" : "1–2 habits")} />}
      </details>

      {weeklyReflections.length > 0 && (
        <details className="ui-card-radius border border-white/10 bg-[#18171e] p-4">
          <summary className="cursor-pointer text-sm font-semibold text-white">{de ? 'Reflexionen aus dem Camp' : 'Camp reflections'}</summary>
          {weeklyReflections.map(([date, entry]) => (
            <div key={date} className="mt-3 border-t border-white/10 pt-2 text-xs text-[#dacde6]">
              <p className="font-bold text-white">{date}</p>
              {[entry.wentWell, entry.improve, entry.tomorrow].filter(Boolean).map((text, index) =>
                <p key={index} className="mt-1 whitespace-pre-wrap break-words">{text}</p>)}
            </div>
          ))}
        </details>
      )}

      <section aria-labelledby="weekly-goals-title">
        <h3 id="weekly-goals-title" className="weekly-goals-heading relative z-10 mx-auto w-fit px-4 py-1 text-[13px] font-bold text-[#281b21]">
          {de ? 'Ziele für nächste Woche' : 'Next Week’s Goals'}
        </h3>
        <form onSubmit={handleSubmit} className="weekly-goals-board -mt-2 px-3 pb-2.5 pt-4">
          {sundayEditable ? (
            <ol className="divide-y divide-[#9f77b1]/20">
              {goals.map((goal, index) => (
                <li key={index} className="flex items-center gap-2 px-1.5">
                  <span className="weekly-goal-bullet" aria-hidden="true" />
                  <input type="text" maxLength={80}
                    aria-label={de ? `Ziel ${index + 1}` : `Goal ${index + 1}`}
                    placeholder={de ? `Ziel ${index + 1}` : `Goal ${index + 1}`}
                    value={goal}
                    onChange={(event) => {
                      const value = event.target.value;
                      setGoals((current) => current.map((entry, position) => position === index ? value : entry));
                    }}
                    className="min-h-10 min-w-0 flex-1 bg-transparent px-1 text-[#eee2f2] placeholder:text-[#a58cb2] focus-visible:outline focus-visible:outline-[#b48ed3] sm:text-sm"
                  />
                </li>
              ))}
            </ol>
          ) : summary.currentGoals.length > 0 ? (
            <ul className="divide-y divide-[#9f77b1]/20">
              {summary.currentGoals.map((goal, index) => (
                <li key={index} className="flex min-h-8 items-center gap-2 px-1.5 py-1.5 text-xs leading-snug text-[#eee2f2]">
                  <span className="weekly-goal-bullet" aria-hidden="true" />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{goal}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-1.5 py-2 text-xs text-[#c4b1ce]">{de ? 'Noch keine Wochenziele eingetragen.' : 'No weekly goals set yet.'}</p>
          )}
          {sundayEditable ? (
            <button type="submit" className="mt-1 flex min-h-9 w-full flex-wrap items-center justify-center gap-2 rounded-lg bg-[#f6dfa9] px-3 text-xs font-bold text-[#241926] hover:bg-[#faeac4]">
              {de ? 'Ziele speichern' : 'Save Goals'}
              {!summary.alreadyReviewed && <RewardList iconClassName="h-3 w-3" items={[{ kind: 'xp', value: '+35' }, { kind: 'gold', value: '+25' }]} />}
            </button>
          ) : (
            <p className="mt-1 flex items-center gap-1.5 px-1.5 text-[10px] text-[#c4b1ce]">
              <Lock className="h-3 w-3" aria-hidden="true" />
              {de ? 'Sonntags bearbeitbar' : 'Editable on Sundays'}
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
