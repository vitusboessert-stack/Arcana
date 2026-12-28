import {useState} from 'react';
import {awards,genres,volumes} from '../engine/keepsakes';
import type {HeroSave,HomeState} from '../types/arcana';
import {Award,BookOpen,Castle,Crown,Ship,Snowflake,PawPrint} from 'lucide-react';

export function RoomDetails({save,finish}:{save:HeroSave;finish:NonNullable<HomeState['finishes']>}) {
  const books=volumes(save);

  return <>
    {!!finish.window && <path d="M14 200V116A27 34 0 0 1 68 116V200Z" fill={finish.window===1?'#f4a050':'#6bdde6'} opacity=".34"/>}
    <g transform="translate(102 104)">
      <path d="M0 0H20V76L10 84L0 76Z" fill="#44253d" stroke="#b87a40"/>
      {awards.map(([id],i)=><g key={id} transform={'translate(10 '+(8+i*12)+')'}>
        <circle r="5" fill={id in (save.home.milestones??{})?'#ffce79':'#291c2e'}/>
        <path d="M0 -4L2 0L0 4L-2 0Z" fill="#8b573c"/>
      </g>)}
    </g>
    {!finish.shelf && books.slice(-4).map((n,i)=><g key={i} opacity=".78" transform={'translate('+(257+i%2*2.6)+' '+(i<2?154:183)+')'}>
      <rect y={-11-i%2*2} width="2.6" height={11+i%2*2} rx=".4" fill={genres[n]?.[2]??'#826e78'}/>
      <path d="M0 -8H2.4M0 -2H2.4" stroke="#d7aa6c" strokeWidth=".5"/>
    </g>)}
  </>;
}

export function TrophyWall({save}:{save:HeroSave}){
  const [shown,set]=useState(0);
  const de=save.language==='de';
  const id=awards[shown][0];
  const dates=save.home.milestones??{};
  return <>
    <div className="wall-medals">{awards.map(([key,en,ger],i)=>{
      const Icon=[Award,BookOpen,Crown,Ship,Snowflake,PawPrint][i]??Castle;
      return <button key={key} aria-pressed={shown===i} data-earned={key in dates} onClick={()=>set(i)}>
        <Icon size={26}/>{de?ger:en}
      </button>;
    })}</div>
    <p>{awards[shown][de?4:3]}</p>
    <strong>{dates[id]?new Date(dates[id]+'T12:00:00').toLocaleDateString(de?'de-DE':'en-GB',{dateStyle:'long'}):
      id in dates?(de?'Freigeschaltet · Datum unbekannt':'Unlocked · date unknown'):(de?'Noch gesperrt':'Locked')}</strong>
    {id==='boss' && save.bossHistory?.map((b,i)=><p key={i}>{b.name} · {b.date}</p>)}
  </>;
}

export function FocusBooks({save}:{save:HeroSave}){
  const books=volumes(save);
  const de=save.language==='de';
  const [page,set]=useState(0);
  const end=books.length-page*30;
  return <>
    <h3>{de?'Fokusbibliothek':'Focus library'} · {books.length}</h3>
    <progress max="600" value={save.focus.totalMinutes%600}/>
    <small>{600-save.focus.totalMinutes%600} min {de?'bis zum nächsten Buch':'until the next volume'}</small>
    <div className="library-spines">{books.slice(Math.max(0,end-30),end).map((n,i)=>
      <span key={i} style={{backgroundColor:genres[n]?.[2]??'#826e78',height:35+i%5*2}}/>)}</div>
    {books.length>30 && <button className="house-option" onClick={()=>set(end>30?page+1:0)}>{de?'Regal':'Shelf'} {page+1} / {Math.ceil(books.length/30)} →</button>}
    <div className="library-key">{genres.map(([en,ger,color],i)=><span key={en}><i style={{background:color}}/>{de?ger:en} · {books.filter(n=>n===i).length}</span>)}</div>
    {books.includes(-1)&&<small>{de?'Grau · ältere Sitzungen ohne Kategorie':'Grey · older sessions without a category'}</small>}
  </>;
}
