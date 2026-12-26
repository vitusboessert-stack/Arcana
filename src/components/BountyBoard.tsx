import { ArrowLeft, ChevronRight, Trophy } from 'lucide-react';
import { phase, preparationProgress } from '../engine/encounters';
import { earnRewards, getCurrentBossDef, getCurrentBossMaxHp } from '../engine/game';
import { village } from '../engine/village';
import type { HeroSave } from '../types/arcana';
import { CompanionMotionSheet } from './CompanionMotionSheet';
import { BossSprite } from './PixelSprite';
import { displayBossName } from './RaidBossCard';
import { RewardIcon } from './RewardIcons';

export function BountyBoard({save, update, close, encounter}: {
  save: HeroSave; update: (fn: (s: HeroSave) => void) => void;
  close: () => void; encounter: () => void;
}) {
  const de = save.language === 'de';
  const title = de ? 'Kopfgeldtafel' : 'Bounty Board';
  const boss = getCurrentBossDef(save);
  const contract = village(save).bounty;
  const won = contract && save.bossWins > contract.wins;
  const preparing = !save.encounter?.started;
  const max = getCurrentBossMaxHp(save);
  const hp = Math.min(max, Math.max(0, save.bossHp));
  const percent = Math.round(100 * (preparing ? preparationProgress(save.encounter).fraction : hp / max));
  const status = won ? (de ? 'Besiegt' : 'Defeated') : contract ? (de ? 'Angenommen' : 'Accepted') : (de ? 'Gesucht' : 'Wanted');
  const acceptOrClaim = () => update(s => {
    const state = s.village = village(s);
    if (!contract && !state.bounty) {
      state.bounty = { name: getCurrentBossDef(s).name, wins: s.bossWins };
    } else if (won && state.bounty && s.bossWins > state.bounty.wins) {
      delete state.bounty;
      earnRewards(s, 50, 50, 'Bounty');
    }
  });

  return <CompanionMotionSheet className="companion-sheet v-sheet bounty-board" label={title} dragToClose onClose={close}>
    {dismiss => <div className="bounty-body">
      <header><button aria-label={de?'Zurück':'Back'} onClick={() => dismiss()}><ArrowLeft size={19}/></button><h2>{title}</h2></header>
      <div className="bounty-art" style={{"--discover":percent*.008} as React.CSSProperties} data-hidden={!won && preparing}>
        {won ? <Trophy size={72}/> : <BossSprite name={boss.name} art={boss.art} wins={save.bossRotationIndex ?? save.bossWins} glow={false}/>}
      </div>
      <small>{status}</small>
      <h2>{displayBossName(won ? contract.name : boss.name)}</h2>
      {!won && <button className="bounty-link" onClick={encounter}>
        <strong>{de?'Boss im Camp ansehen':'View boss in Camp'}<ChevronRight size={18}/></strong>
        <span>{preparing ? (de?'Vorbereitung':'Preparation') : 'Phase '+['','I','II','III'][phase(hp,max)]}
          <b>{preparing ? percent+'%' : hp+' / '+max+' HP'}</b></span>
        <span className="bounty-track"><i style={{width:percent+'%',background:preparing?'var(--arcana-lavender)':'#fc6772'}}/></span>
      </button>}
      <div className="bounty-loot"><strong>{de?'Belohnung':'Reward'}</strong>
        <RewardIcon kind="xp" className="size-5"/>50 XP
        <RewardIcon kind="gold" className="size-5"/>50 Gold
      </div>
      <button className="v-action" onClick={contract && !won ? encounter : acceptOrClaim}>
        {won ? (de?'Belohnung abholen':'Claim reward') : contract ? (de?'Zum Boss':'Go to boss') : (de?'Auftrag annehmen':'Accept bounty')}
      </button>
    </div>}
  </CompanionMotionSheet>;
}
