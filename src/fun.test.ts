import { test } from 'node:test';
import assert from 'node:assert/strict';
import { funQuestions, scoreFun } from './fun.js';

test('eight original party prompts have enough curated variety',()=>{
  assert.equal(funQuestions.length,8);
  assert.ok(funQuestions.every(question=>question.answers.length>=9));
});
test('an uncatalogued idea still gets lift while rare verified ideas score higher',()=>{
  const [rare,idea]=scoreFun(funQuestions[0],['Rubber duck','paperclip']);
  assert.equal(rare.points,90);assert.equal(idea.points,15);
});
test('matching answers split points and a clear spelling slip canonicalizes',()=>{
  const [a,b,typo]=scoreFun(funQuestions[0],['Rubber duck','rubber duck','Rubber duk']);
  assert.equal(a.points,30);assert.equal(b.points,30);assert.equal(typo.points,30);
  assert.equal(typo.canonical,'Rubber duck');assert.equal(typo.corrected,true);
});
