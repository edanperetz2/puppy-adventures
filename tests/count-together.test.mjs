import test from 'node:test';
import assert from 'node:assert/strict';
import { counterState } from '../dist/count-together.js';
import { numberPracticeBank, numberQuestion, spokenNumber } from '../dist/number-workshop.js';
import { CLIPS } from '../dist/content.js';

test('the step-by-step counter reaches every workshop answer including 0, 100, and either addition order', () => {
  for(const question of numberPracticeBank(20).values()) {
    for(const layout of [undefined, 'small-first']) {
      const task={...question,layout}, path=task.path;
      const {answer}=numberQuestion({path,index:0,questions:[task]});
      const initial=counterState(path,task,-1);
      let previous=initial;
      for(let i=0;i<=initial.steps;i++) {
        const step=counterState(path,task,i);
        assert.equal(step.done,i===initial.steps);
        if(i)assert.equal(step.value-previous.value,Number(previous.change.replace('−','-')));
        assert.ok(spokenNumber(step.value).every(key=>CLIPS[key]), String(step.value));
        previous=step;
      }
      assert.equal(previous.value,answer);
      assert.deepEqual(counterState(path,task,initial.steps+1),previous);
    }
  }
});
