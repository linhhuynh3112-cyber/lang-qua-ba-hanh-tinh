// Integer hundredths carry between payouts to keep even a single paved path useful.
export const buildingBonus={
 house:['vi',2],garden:['math',3],plaza:['en',3],school:['vi',4],path:['math',1],bridge:['en',2],
 library:['vi',5],market:['math',5],workshop:['math',4],dock:['en',4],pond:['math',3],
 hall:['en',5],centre:['vi',6],greenhouse:['math',6],station:['en',6]
};
export function bonusRates(s){
 const rates={math:0,vi:0,en:0};
 for(const b of Object.values(s.worlds[s.active].buildings)){
  const [k,n]=buildingBonus[b.type];rates[k]+=n*b.level;
 }
 return rates;
}
export function rewardQuote(s,k,base,rates=bonusRates(s)){
 const hundredths=(s.bonusCarry?.[k]||0)+base*rates[k];
 return {amount:base+Math.floor(hundredths/100),carry:hundredths%100};
}
export function payReward(s,k,base){
 const {amount,carry}=rewardQuote(s,k,base);
 (s.bonusCarry??={})[k]=carry;s.wallet[k]+=amount;return amount;
}
export function previewRewards(s,base){
 const rates=bonusRates(s);
 return Object.fromEntries(Object.entries(base).map(([k,n])=>[k,rewardQuote(s,k,n,rates).amount]));
}
