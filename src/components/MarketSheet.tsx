import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Minus, Plus, X, Info, ChevronRight } from 'lucide-react';
import { RewardValue } from './RewardIcons';
import './market.css';

export interface MarketRow {
  id: string; name: string; cost: number; detail: string; art: ReactNode;
  owned?: boolean; worn?: boolean; action?: string; rarity?: string;
  run: (quantity: number) => void;
}

export function MarketSheet({ item, gold, price, selling, supply, de, close, sell }: {
  item: MarketRow; gold: number; price: number; selling: boolean; supply: boolean;
  de: boolean; close: () => void; sell: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const [quantity, setQuantity] = useState(1);
  const trade = selling || !item.owned;
  const limit = supply ? Math.max(1, Math.min(100, 1 + Math.floor((gold - price) / item.cost))) : 1;
  const total = price + (quantity - 1) * item.cost;
  const balance = gold + (selling ? total : -total);
  const action = selling ? (de ? 'Verkaufen' : 'Sell') : (de ? 'Kaufen' : 'Buy');
  const number = (n: number) => n.toLocaleString(de ? 'de-DE' : 'en-US');
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { el.close(); document.body.style.overflow = previous; };
  }, []);

  return <dialog ref={dialog} className="market-sheet" aria-labelledby="trade-name"
    onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <div className="trade-panel">
      <div className="trade-grip"
        onPointerDown={e => { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            dialog.current!.style.translate = '0 ' + Math.max(0, e.clientY - start.current) + 'px';
        }}
        onPointerCancel={() => { if (dialog.current) dialog.current.style.translate = ''; }}
        onPointerUp={e => {
          if (e.currentTarget.hasPointerCapture(e.pointerId) && e.clientY - start.current > 64 && e.clientY > 0) close();
          else if (dialog.current) dialog.current.style.translate = '';
        }} />
      <header className="flex items-center gap-3">
        <span className="market-art">{item.art}</span>
        <div className="min-w-0 flex-1">
          <h2 id="trade-name">{item.name}</h2>
          <p>{[item.rarity, supply ? (de ? 'Vorräte' : 'Supplies') : item.detail, item.worn && (de ? 'Angelegt' : 'Equipped')].filter(Boolean).join(' · ')}</p>
        </div>
        <button type="button" aria-label={de ? 'Schließen' : 'Close'} onClick={close}><X size={18}/></button>
      </header>
      <details className="trade-box">
        <summary><Info size={16}/> {de ? 'Gegenstandsdetails' : 'Item details'} <ChevronRight size={16} className="ml-auto"/></summary>
        <p>{item.detail}{supply && (de ? ' · Sofort wirksam' : ' · Used immediately')}</p>
      </details>
      {selling && item.worn && <p>{de ? 'Wird beim Verkauf abgelegt.' : 'This will be unequipped when sold.'}</p>}
      {trade && <>
        <div className="flex items-center justify-between"><strong>{de ? 'Menge' : 'How many'}</strong>
          <small>{price !== item.cost && supply ? (de ? 'Erster Artikel reduziert' : 'First item discounted') : ''} <RewardValue kind="gold" value={supply ? item.cost : price}/> {de ? 'pro Stück' : 'each'}</small>
        </div>
        <div className="trade-box flex items-center gap-2">
          <span className="min-w-0 flex-1">{item.name}</span>
          {supply && <button onClick={() => setQuantity(limit)}>{de ? 'Alle' : 'All'}</button>}
          <button aria-label={de ? 'Weniger' : 'Decrease'} disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}><Minus size={14}/></button>
          <b>{quantity}</b>
          <button aria-label={de ? 'Mehr' : 'Increase'} disabled={quantity >= limit} onClick={() => setQuantity(quantity + 1)}><Plus size={14}/></button>
        </div>
        <div className="trade-box trade-totals">
          <span>{de ? 'Dein Gold' : 'Your gold'}</span><span>{number(gold)}</span>
          <span>{item.name}</span><span style={{color: selling ? '#99d6b6' : '#ed988c'}}>{selling ? '+' : '−'}{number(total)}</span>
          <span>{de ? 'Gold danach' : 'Gold left'}</span><b>{number(balance)}</b>
        </div>
      </>}
      <button className="trade-action" disabled={trade ? balance < 0 : item.action === (de ? 'Aktiv' : 'Active')}
        onClick={() => { close(); if (selling) sell(item.id); else item.run(quantity); }}>
        {!trade ? item.action : balance < 0 ? (de ? 'Nicht genug Gold' : 'Not enough gold') :
          de ? quantity + ' × ' + item.name + ' ' + action.toLowerCase() : action + ' ' + quantity + ' ' + item.name}
      </button>
    </div>
  </dialog>;
}
