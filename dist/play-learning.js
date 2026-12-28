import { trainObservation } from './train-rules.js';
import { riverStories } from './river-story.js';

// Record what the child actually practised. The postcard's creative choices
// and self-checked writing are separate from scored recognition questions.
export function playObservation(kind,round) {
  const {data,index}=round;
  if(kind.startsWith('train-'))return trainObservation(kind.slice(6),round);
  if(kind==='postcard' && index!==4)return null;
  if(kind==='flight') {
    if(index===5)return null; // Any stamp completes the gift.
    const [domain,target]=[['english',data.recipient],['math','stars-'+data.goal],['letters',data.word],
      ['english',data.path.join('-')],['english',data.color]][index];
    const info={domain,item:'flight:'+target,eventId:round.id+':play:'+index};
    return {info,kind:round.helped.includes(index)?'helped':'independent',mode:''};
  }
  if(kind==='bob') {
    // Decorating the puppy's home is a creative choice.
    if(index===5)return null;
    const [domain,target]=[['english',data.tool],['math','rows'],['math','triangle'],['letters','house'],['english',data.color]][index];
    const info={domain,item:'builder:'+target,eventId:round.id+':play:'+index};
    return {info,kind:round.helped.includes(index)?'helped':'independent',mode:''};
  }
  const storyStep=riverStories[kind]?.[index];
  if (storyStep && !storyStep.domain) return null;
  const details=storyStep ? [storyStep.domain,'river:'+kind+':'+index,'']
    :kind==='postcard'?['letters','post-word:'+data.animal,data.keyboard?'keyboard':data.mode]
    :kind==='detective'?['hebrew','detective:'+data.cases[index].field,'']
    :kind==='bridge'?['math','bridge:'+data.steps[index].goal,'']
    :['english','movement:'+data.turns[index].verb,''];
  const [domain,item,mode]=details;
  const info = {domain,item,eventId:round.id+':play:'+index};
  const support = kind === 'verbs' ? data.turns[index].support : '';
  if (support === 'example') return {info,kind:'practice',mode:support};
  return {info,kind:kind==='postcard'?'practice':round.helped.includes(index)?'helped':'independent',mode:support||mode};
}

// Only count answered turns. An old assisted score cannot tell us which
// help was used, so leave it in the original aggregate.
export function verbEvidence(round) {
  if (!round) return null;
  const answered = round.index + Number(round.solved);
  if (!answered) return null;
  const counts = {independent:0,example:0,hint:0,retry:0};
  for (let i=0; i<answered; i++) {
    const bucket = round.helped.includes(i) ? round.data.turns[i].support : 'independent';
    if (!Object.hasOwn(counts,bucket)) return null;
    counts[bucket]++;
  }
  return counts;
}
