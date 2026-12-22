import test from 'node:test';import assert from 'node:assert/strict';import {run,sample} from './app.mjs';
test('extracts skill evidence without ranking candidates',()=>{const r=run(sample);assert.deepEqual(r.candidates.map(c=>c.id),['candidate-a','candidate-b']);assert.equal(r.candidates[0].evidence[1].status,'mentioned');assert.equal(r.candidates[1].evidence[2].status,'not evidenced');assert.equal(r.humanReviewRequired,true);});
test('does not match skills inside unrelated words',()=>assert.equal(run({requiredSkills:['SQL'],candidates:[{id:'a',resume:'Used nosql databases.'}]}).candidates[0].evidence[0].status,'not evidenced'));
test('rejects duplicate candidates',()=>assert.throws(()=>run({...sample,candidates:[sample.candidates[0],sample.candidates[0]]})));
