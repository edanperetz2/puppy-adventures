import { WORDS, ANIMALS, COLORS, NUMBERS, CLIPS, MISSIONS, READING_LEVELS } from './content.js?v=2.7.1-pepper';
import { LETTERS } from './letters.js';
import { clockTime, CLOCK_LEVELS } from './clock.js';
import { CHARACTERS, CHARACTER_COLLECTIONS, CHARACTER_LEVELS, CHARACTER_MODES } from './characters.js?v=2.2.2-six';
import { adventurePhase, isSessionLength, SESSION_LENGTH } from './adventure.js?v=2.2.2-six';
import { actOutPrompt, canActOut, cleanActOutMoves } from './act-out.js?v=2.7.0-science';
import { LITTLE_STORIES } from './activities.js';
import { isDirectorStage } from './story-director.js';
import { storyClue } from './story-practice.js';
import { restoreWordFormQuestion } from './word-form-match.js';
import { clearListeningOptions } from './english-listening-contrast.js';

export function roundKey(mission, settings) {
  if (mission === 'letters') return `letters:${settings.letterLanguage}${settings.letterMode === 'words' ? ':words' : ''}`;
  return `${mission}:${mission==='hebrew'?settings.reading:mission==='clock'?settings.clockLevel:mission==='characters'?`${settings.characterLevel}:${settings.characterMode}`:'default'}`;
}
export function packRound(round) {
  if(!round||round.awarded)return null;
  return {...round,questions:round.questions.map(q=>({...q,word:q.word?.id,letter:q.letter?{id:q.letter.id,language:q.letter.language}:undefined,character:q.character?.id,target:q.target?.id,options:q.options.map(o=>o.id),time:q.time?{hour:q.time.hour,minute:q.time.minute}:undefined})),attempted:[...round.attempted],helped:[...round.helped],counted:[...round.counted],observed:[...(round.observed||[])],at:round.at||Date.now()};
}
export function unpackRound(raw) {
  if(!raw || !Object.hasOwn(MISSIONS,raw.mission)||!Array.isArray(raw.questions)||!isSessionLength(raw.questions.length)||!/^[0-9a-f-]{36}$/i.test(raw.id||'')||!Number.isInteger(raw.index)||raw.index<0||raw.index>=raw.questions.length)return null;
  try {
    const matchingWords = raw.questions.some(q => q.type === 'word-form') || raw.mission === 'letters' && raw.key?.endsWith(':words');
    if (matchingWords) {
      const prompt = `word-form-${raw.letterLanguage}`;
      if (raw.mission !== 'letters' || !Object.hasOwn(LETTERS, raw.letterLanguage) ||
        raw.key !== roundKey('letters', { letterLanguage: raw.letterLanguage, letterMode: 'words' }) ||
        raw.questions.length !== SESSION_LENGTH ||
        !raw.questions.every(q => q.type === 'word-form' && q.prompt === prompt && q.hint === `${prompt}-hint`) ||
        new Set(raw.questions.map(q => q.word)).size !== SESSION_LENGTH) return null;
    }
    const questions=raw.questions.map((d,i)=>{
      if (matchingWords) {
        const question = restoreWordFormQuestion(raw.letterLanguage, d, i);
        if (!question) throw Error();
        return question;
      }
      const q={id:`${raw.mission}-${i}`,type:d.type,phase:adventurePhase(i,raw.questions.length),prompt:d.prompt,hint:d.hint};
      if(!CLIPS[q.prompt]||!CLIPS[q.hint]||!Array.isArray(d.options)||d.options.length<2||d.options.length>3)throw Error();
      let pool;
      if (d.type === 'read') {
        q.word = WORDS.find(word => word.id === d.word);
        if (!q.word) throw Error();
        pool = WORDS;
        q.answer = q.word.id;
        if ((raw.reading === 'captions' || d.followDirector && raw.reading === LITTLE_STORIES.route.level) && raw.mission === 'hebrew') {
          if (q.word.level !== 10 || q.word.playOnly || d.direction !== 'picture-sentence') throw Error();
          q.direction = d.direction;
          pool = WORDS.filter(word => word.family === q.word.family && !word.playOnly);
        }
        if (d.actOut === true && raw.mission === 'hebrew' && raw.reading === LITTLE_STORIES.route.level && canActOut(q.word)) {
          q.actOut = true;
          q.prompt = actOutPrompt(q.word);
        }
      }
      else if(d.type==='letter'){
        q.letter=LETTERS[d.letter?.language]?.find(l=>l.id===d.letter.id);if(!q.letter)throw Error();
        pool=LETTERS[d.letter.language];q.answer=q.letter.id;q.showModel=d.showModel===true;
        // Older rounds always showed the familiar form as the clue.
        q.direction=d.direction==='to-main'?'to-main':'to-alternate';
        q.targetClip=q.direction==='to-main'?undefined:q.letter.clip;
        // Earlier drafts used the assisted score for both grading and restoring the visual clue.
        q.visualHintShown = d.visualHintShown === true || (
          !Object.hasOwn(d, 'visualHintShown') && Array.isArray(raw.helped) && raw.helped.includes(i)
        );
      }
      else if(d.type==='character'){q.character=CHARACTERS.find(c=>c.id===d.character);if(!q.character||!['picture-name','name-picture'].includes(d.direction)||!Object.hasOwn(CHARACTER_COLLECTIONS,d.collection))throw Error();Object.assign(q,{collection:d.collection,direction:d.direction,tier:Math.min(3,Math.max(1,Number(d.tier)||1)),answer:q.character.id});pool=CHARACTERS.filter(c=>c.tiers[d.collection]);}
      else if(d.type==='clock'){if(!Number.isInteger(d.time?.hour)||d.time.hour<1||d.time.hour>12||!Number.isInteger(d.time.minute)||d.time.minute<0||d.time.minute>59)throw Error();q.time=clockTime(d.time.hour,d.time.minute);q.answer=q.time.id;pool=Array.from({length:12},(_,h)=>Array.from({length:60},(_,m)=>clockTime(h+1,m))).flat();}
      else if(d.type==='listen'){if(!['animal','color','number'].includes(d.kind))throw Error();pool=d.kind==='animal'?ANIMALS:d.kind==='color'?COLORS:Array.from({length:21},(_,number)=>({id:String(number),number,en:NUMBERS[number]}));q.target=pool.find(t=>t.id===d.target);if(!q.target)throw Error();Object.assign(q,{kind:d.kind,answer:q.target.id,targetClip:`en-${q.target.id}`});}
      else if(['count','add'].includes(d.type)){if(![d.a,d.b,d.total].every(n=>Number.isInteger(n)&&n>=0&&n<=20)||d.a+d.b!==d.total||!['apple','flower','berry','ball','star','heart'].includes(d.item))throw Error();Object.assign(q,{a:d.a,b:d.b,total:d.total,item:d.item,answer:String(d.total)});pool=Array.from({length:21},(_,number)=>({id:String(number),number}));}
      else throw Error();
      q.options=d.options.map(id=>pool.find(o=>o.id===id));if(q.options.some(o=>!o)||new Set(d.options).size!==d.options.length||!d.options.includes(q.answer))throw Error();
      if (raw.reading === LITTLE_STORIES.route.level && (d.director || d.followDirector)) {
        if (q.type !== 'read' || q.actOut || !isDirectorStage(q.word,q.options)) throw Error();
        q.director = d.director === true;
        q.followDirector = !q.director;
      }
      if (q.type === 'listen') {
        const cap = q.kind === 'number' ? [5, 10, 20].find(limit => q.options.every(o => o.number <= limit)) : null;
        q.options = clearListeningOptions(q.options, q.target, cap ? pool.slice(0, cap + 1) : pool);
      }
      return q;
    });
    const ints=value=>new Set((Array.isArray(value)?value:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<questions.length));
    const restored = {id:raw.id,key:typeof raw.key==='string'&&/^[a-z0-9:_-]{1,96}$/.test(raw.key)?raw.key:`${raw.mission}:default`,mission:raw.mission,questions,index:raw.index,resolved:raw.resolved===true,attempted:new Set((raw.attempted||[]).filter(id=>questions[raw.index].options.some(o=>o.id===id))),counted:new Set((raw.counted||[]).filter(n=>/^(\d{1,2})$/.test(String(n))&&Number(n)<40).map(String)),helped:ints(raw.helped),observed:ints(raw.observed),letterIds:Array.isArray(raw.letterIds)?raw.letterIds.filter(id=>LETTERS[raw.letterLanguage]?.some(l=>l.id===id)).slice(0,3):null,letterLanguage:raw.letterLanguage==='english'?'english':'hebrew',reading:Object.hasOwn(READING_LEVELS,raw.reading)?raw.reading:'short',clockLevel:Object.hasOwn(CLOCK_LEVELS,raw.clockLevel)?raw.clockLevel:'hours',characterLevel:Object.hasOwn(CHARACTER_LEVELS,raw.characterLevel)?raw.characterLevel:'friends',characterMode:Object.hasOwn(CHARACTER_MODES,raw.characterMode)?raw.characterMode:'mixed',sticker:null,awarded:false,at:Number.isSafeInteger(raw.at)?raw.at:0};
    if (raw.started === true) restored.started = true;
    const current = questions[restored.index];
    if (!restored.resolved && restored.helped.has(restored.index) && ['word-form','character'].includes(current.type) && current.options.some(o=>o.id === raw.letterClue && o.id !== current.answer)) restored.letterClue = raw.letterClue;
    if (restored.letterClue && raw.letterModelShown === true) restored.letterModelShown = true;
    if (current.actOut) restored.actOutMoves = cleanActOutMoves(current.word, restored.id, raw.actOutMoves, restored.resolved);
    if (restored.mission === 'hebrew' && [LITTLE_STORIES.route.level,'captions'].includes(restored.reading)) {
      if (!restored.resolved && restored.helped.has(restored.index) && storyClue(current.word, raw.storyClue)) {
        restored.storyClue = raw.storyClue;
      }
      if (questions.length === LITTLE_STORIES.steps
          && Number.isInteger(raw.storyReview) && raw.storyReview > 0 && raw.storyReview < questions.length) {
        restored.storyReview = raw.storyReview;
      }
    }
    return restored;
  }catch{return null;}
}
export function cleanDrafts(raw){return Object.fromEntries(Object.values(raw||{}).slice(0,40).map(unpackRound).filter(Boolean).map(r=>[r.key,packRound(r)]));}
