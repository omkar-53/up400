import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questions, resolve, score, parseNumber, validateContent } from './game.js';

test('eight verified questions use a 20-second clock and valid scoring data',()=>{
  assert.equal(questions.length,8);
  assert.doesNotThrow(()=>validateContent(questions));
  assert.ok(questions.every(q=>q.seconds===20&&q.source.startsWith('https://')));
});

test('canonical aliases and a unique spelling slip match without changing points',()=>{
  const q=questions[0];assert.equal(q.kind,'gems');if(q.kind!=='gems')return;
  assert.equal(score(q,'  H  ').points,25);
  assert.equal(score(q,'Tungsten').points,95);
  assert.deepEqual(resolve(q,'Tungsten'),{answer:q.answers.find(a=>a.label==='Tungsten'),corrected:false});
  assert.equal(score(q,'Tungstenf').canonical,'Tungsten');
  assert.equal(score(q,'Tungstenf').corrected,true);
  assert.equal(score(q,'a made up metal').status,'unresolved');
});

test('bullseye and estimate scores are bounded and deterministic',()=>{
  const bull=questions[2],estimate=questions[1];
  assert.equal(score(bull,'Jupiter').points,70);
  assert.equal(score(bull,'Mars').points,38);
  assert.equal(score(estimate,'384400 km').points,100);
  assert.equal(score(estimate,'238855 miles').points,100);
  assert.equal(score(estimate,'1').points,0);
  assert.equal(parseNumber('not a number','km'),null);
});

test('conflicting aliases are rejected by content validation',()=>{
  const copy=structuredClone(questions);
  const first=copy[0];if(first.kind!=='gems')return;
  first.answers[0].aliases=['Carbon'];
  assert.throws(()=>validateContent(copy),/Conflicting alias/);
});
