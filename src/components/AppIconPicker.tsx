import {useEffect, useState} from 'react';
import {Check, Palette} from 'lucide-react';
import {activeIcon, applyIcon, iconBridge, iconNames, icons, iconUrl, type IconName} from '../appIcons';
import {CompanionMotionSheet} from './CompanionMotionSheet';
import './appIcons.css';

export function AppIconPicker({de}:{de:boolean}) {
  const [current,setCurrent]=useState(activeIcon);
  const [choice,select]=useState<IconName>();
  const [busy,setBusy]=useState(false);
  const [failed,setFailed]=useState(false);
  const title=de?'App-Symbol':'App Icon';
  const label=(name:IconName)=>de?icons[name]:name;
  useEffect(()=>{
    let mounted=true;
    iconBridge?.postMessage('current').then(name=>{
      if(mounted && iconNames.includes(name as IconName)) setCurrent(name as IconName);
    }).catch(()=>{});
    return ()=>{mounted=false};
  },[]);
  return <>
    <button className="app-icon-row flex w-full items-center gap-3 p-6 text-left" onClick={()=>{select(current);setFailed(false)}}>
      <Palette size={16} className="text-secondary"/>
      <span className="flex-1 text-sm font-semibold">{title}
        <span className="block text-xs font-normal text-secondary">{label(current)}</span>
      </span>
      <img alt="" width="44" height="44" src={iconUrl(current)}/>
    </button>
    {choice && <CompanionMotionSheet className="companion-sheet icon-picker" label={title}
      canDismiss={()=>!busy} onClose={()=>select(undefined)}>
      {dismiss=><div className="icon-content">
        <header><h2>{title}</h2><button data-sheet-close disabled={busy} aria-label={de?'Schließen':'Close'} onClick={()=>dismiss()}/></header>
        <div className="icon-grid">
          {iconNames.map(name=><button key={name} aria-pressed={name===choice} disabled={busy}
            onClick={()=>{select(name);setFailed(false)}}>
            <img src={iconUrl(name)} width="512" height="512" alt=""/>
            {label(name)}
            <span>{choice===name && <Check size={12} strokeWidth={3}/>}</span>
          </button>)}
        </div>
        {!iconBridge && <p className="text-xs text-secondary">
          {de?'Bereits installierte iPhone-Web-Apps behalten ihr Symbol. Für einen eigenen Kurzbefehl kannst du das Bild speichern.':'Installed iPhone web apps keep their icon. Save the image to use it with Shortcuts.'}
          {' '}<a href={iconUrl(choice)} download={'Arcana-'+choice+'.png'}>{de?'Bild speichern':'Save image'}</a>
        </p>}
        {failed && <p role="alert">{de?'Symbol konnte nicht geändert werden.':'Could not change the icon.'}</p>}
        <button className="v-action" disabled={busy || current===choice} onClick={async()=>{
          setBusy(true);
          setFailed(false);
          try {
            await applyIcon(choice);
            setCurrent(choice);
            dismiss(()=>{});
          } catch { setFailed(true); }
          finally { setBusy(false); }
        }}>{busy?'…':current===choice?(de?'Aktuelles Symbol':'Current icon'):(de?'Symbol ändern':'Change icon')}</button>
      </div>}
    </CompanionMotionSheet>}
  </>;
}
