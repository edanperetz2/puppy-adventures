import { readingScenes } from './lesson-readings.js';
export const lessonSpeech={};
function register(name,text,lang='he-IL') {
  lessonSpeech[name]={text,lang,source:`./assets/lessons/${name}.mp3`};
}
readingScenes.forEach((row,i)=>register('read-'+i,row[3]));
