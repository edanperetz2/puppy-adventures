import { problems } from './lesson-problems.js';
import { readingScenes } from './lesson-readings.js';
export const lessonSpeech={};
function register(name,text,lang='he-IL') {
  lessonSpeech[name]={text,lang,source:`./assets/lessons/${name}.mp3`};
}
readingScenes.forEach((row,i)=>register('read-'+i,row[3]));
const units='zero one two three four five six seven eight nine'.split(' ');
const tens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
for(let n=21;n<=100;n++){
  const text=n===100?'one hundred':tens[Math.floor(n/10)]+(n%10?'-'+units[n%10]:'');
  register('heard-'+n,text,'en-US');
}
for(const word of 'hen pen map bat pot mug drum lamp jump sleep eat swim door refrigerator window key umbrella pan'.split(' ')) {
  register('listen-'+word,word,'en-US');
}
for(const [kind,stories] of Object.entries(problems)) {
  stories.forEach((story,i)=>register(`problem-${kind}-${i}`,story[3]));
}
