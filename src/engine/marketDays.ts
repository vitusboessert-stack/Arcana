import { COSMETICS, ITEMS, QUEST_SHOP, type HeroSave } from '../types/arcana';
import { buyCosmetic,buyItem,buyQuestItem,getDiscountedCost,isGearAllowedForClass,today } from './game';

export const weekday=(date:string)=>new Date(date+'T12:00:00').getDay();
export const events=[
  ['Rare adornments','Seltene Zierstücke','Astral atelier','Sternenatelier'],
  ['Merchant Monday','Händlerrabatt','Market square','Marktplatz'],
  ['Tomorrow · Gear sale','Morgen · Rüstmarkt','Forge','Schmiede'],
  ['Gear sale','Rüstmarkt','Forge stall','Schmiedestand'],
  ['Tomorrow · Tavern night','Morgen · Schankabend','Tavern','Taverne'],
  ['Tavern night','Schankabend','Tavern · +20 HP','Taverne · +20 HP'],
  ['Wandering market','Wandermarkt','Market square','Marktplatz']
];
export function marketOffers(s:HeroSave,date=today()){
  const day=weekday(date);
  const week=Math.floor(Date.parse(date)/604800000);
  const gear=ITEMS.filter(i=>!i.seasonal && i.cost>0 && isGearAllowedForClass(i,s.className) && !s.owned.includes(i.id) && Object.values(i.stats).some(Boolean));
  const rare=COSMETICS.filter(i=>i.shop==='Time Traveler Shop'&&!s.ownedCosmetics.includes(i.id));
  const goods=day===0?rare:day===3?gear:day===1?QUEST_SHOP.filter(i=>i.id!=='mystery-chest'):day===6?QUEST_SHOP:[];
  const discount=day===3?30:day===6?25:20;
  return Array.from({length:Math.min(3,goods.length)},(_,i)=>{
    const item=goods[(week+i)%goods.length];
    const base=getDiscountedCost(s,item.cost);
    return {item,base,discount,price:Math.max(1,Math.round(base*(1-discount/100)))};
  });
}
export function buyMarketOffer(s:HeroSave,id:string,date=today()){
  if(s.marketPurchase===date) return false;
  const deal=marketOffers(s,date).find(d=>d.item.id===id);
  if(!deal || s.gold<deal.price) return false;
  // Apply the market subsidy only to this transaction. Keep standard ownership and inventory checks.
  const subsidy=deal.base-deal.price;
  s.gold+=subsidy;
  const buy=weekday(date)===0?buyCosmetic:weekday(date)===3?buyItem:buyQuestItem;
  if(!buy(s,id)){s.gold-=subsidy;return false}
  s.marketPurchase=date;
  return true;
}
