import {Sparkles} from 'lucide-react';
import {CompanionMotionSheet} from './CompanionMotionSheet';
import './merlinFavor.css';

export function MerlinFavor({title,de,close}:{title:string;de:boolean;close:()=>void}) {
  const name=de?'Merlins Gunst':'Merlin’s Favor';
  return <CompanionMotionSheet className="companion-sheet favor-sheet" label={name} onClose={close}>
    {dismiss=><div className="favor-info">
      <div className="td-handle"/>
      <header>
        <i><Sparkles size={23} fill="currentColor"/></i>
        <div><h2>{name}</h2><p>{title}</p></div>
        <button data-sheet-close aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/>
      </header>
      <p>{de?'An ungefähr jedem dritten Tag wählt Merlin zufällig eine offene Gewohnheit oder Aufgabe aus. Heute hat er diese gewählt.':'About one day in three, Merlin picks one of your open habits or to-dos at random. Today he chose this one.'}</p>
      <aside>
        <strong>{de?'Heute bis Mitternacht':'Until midnight tonight'}</strong>
        <p>{de?'Schließe sie heute ab, um den Bonus automatisch zu erhalten. Du musst ihn nicht extra abholen.':'Complete it today and the bonus is yours. It’s included in your rewards automatically.'}</p>
      </aside>
      <section>
        <h3>{de?'Dein Bonus':'Your bonus'}</h3>
        <p>✦　{de?'1,5× XP, Gold und Boss-Schaden':'1.5× XP, gold and boss damage'}</p>
        <p>✦　{de?'20 % statt 10 % Chance auf ein Zufallsereignis':'20% chance of a random event, up from 10%'}</p>
      </section>
      <div className="favor-odds">{de?'Tägliche Chance':'Daily chance'}<strong>{de?'1 von 3':'1 in 3'}</strong></div>
      <button className="v-action" onClick={()=>dismiss()}>{de?'Verstanden':'Got it'}</button>
    </div>}
  </CompanionMotionSheet>;
}
