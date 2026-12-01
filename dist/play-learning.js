// Record what the child actually practised. The postcard's creative choices
// and self-checked writing are separate from scored recognition questions.
export function playObservation(kind,round) {
  const {data,index}=round;
  if(kind==='postcard' && index!==4)return null;
  const details=kind==='postcard'?['letters','post-word:'+data.animal,data.keyboard?'keyboard':data.mode]
    :kind==='detective'?['hebrew','detective:'+data.cases[index].field,'']
    :kind==='bridge'?['math','bridge:'+data.steps[index].goal,'']
    :['english','movement:'+data.turns[index].verb,''];
  const [domain,item,mode]=details;
  return {info:{domain,item,eventId:round.id+':play:'+index},kind:kind==='postcard'?'practice':round.helped.includes(index)?'helped':'independent',mode};
}
