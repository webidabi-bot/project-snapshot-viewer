import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseSnapshot, validateSnapshot, selectProjects, summarize, MAX_PROJECTS } from '../snapshot.js';
const example = JSON.parse(readFileSync(new URL('../examples/demo.json', import.meta.url)));

test('loads valid snapshots without mutating input and normalizes optional fields', () => {
  const before = structuredClone(example), snapshot = validateSnapshot(example);
  assert.deepEqual(example,before);
  assert.equal(snapshot.projects[5].owner,'Volunteer Team');
  assert.equal(snapshot.projects[5].dueDate,'');
  assert.equal(snapshot.projects[1].blocker,'');
  const minimal = { ...example, projects:[{name:'Minimal',status:'Planning',priority:'Low',risk:'Clear',progress:0}] };
  assert.equal(validateSnapshot(minimal).projects[0].owner,'Unassigned');
});

test('rejects malformed JSON, shape errors, unsafe enum values, and invalid numbers', () => {
  assert.throws(()=>parseSnapshot('{broken'), /valid JSON/);
  for (const mutate of [
    data=>{data.projects=null}, data=>{data.extra=true}, data=>{data.projects[0].status='<img onerror=alert(1)>'},
    data=>{data.projects[0].priority='Urgent'}, data=>{data.projects[0].risk='Unknown'},
    data=>{data.projects[0].progress='100'}, data=>{data.projects[0].progress=Infinity}, data=>{data.projects[0].progress=-1},
    data=>{data.projects[0].progress=101}, data=>{data.projects[0].owner=[]}, data=>{data.projects[0].name=' '},
    data=>{data.projects[0].extra='ignored'}, data=>{data.projects[0]=null},
  ]) { const data=structuredClone(example);mutate(data);assert.throws(()=>validateSnapshot(data)); }
  assert.throws(()=>parseSnapshot('{"__proto__": {"polluted":true}}'), /unsupported field/);
});

test('validates actual calendar dates and timezone-bearing snapshot dates', () => {
  for (const lastUpdated of ['2026-02-30T12:00:00Z','2026-11-28','2026-11-28T25:00:00Z','2026-11-28T12:00:00','not a date']) assert.throws(()=>validateSnapshot({...example,lastUpdated}));
  assert.equal(validateSnapshot({...example,lastUpdated:'2024-02-29T12:00:00+01:00'}).lastUpdated,'2024-02-29T12:00:00+01:00');
  const invalid=structuredClone(example);invalid.projects[0].dueDate='2026-02-30';assert.throws(()=>validateSnapshot(invalid), /dueDate/);
});

test('combines filters and searches optional text case-insensitively', () => {
  const {projects}=validateSnapshot(example);
  assert.deepEqual(selectProjects(projects,{search:' GARDEN ',status:'In Progress',priority:'High'}).map(p=>p.name),['Community Garden']);
  assert.equal(selectProjects(projects,{search:'library'}).length,1);
  assert.equal(selectProjects(projects,{search:'booklet'}).length,1);
  assert.equal(selectProjects(projects,{status:'Blocked',priority:'Low'}).length,0);
});

test('sorts numbers and missing dates without changing source order', () => {
  const {projects}=validateSnapshot(example),before=structuredClone(projects);
  assert.deepEqual(selectProjects(projects,{},'progress','asc').map(p=>p.progress),[5,10,40,50,65,100]);
  assert.equal(selectProjects(projects,{},'progress','desc')[0].progress,100);
  selectProjects(projects,{},'dueDate','asc');assert.deepEqual(projects,before);
});

test('summaries describe filtered records and handle empty snapshots', () => {
  const {projects}=validateSnapshot(example);
  assert.deepEqual(summarize(projects),{total:6,counts:{Complete:1,'In Progress':2,Planning:2,Blocked:1},average:45});
  assert.equal(summarize(selectProjects(projects,{status:'In Progress'})).average,58);
  assert.equal(summarize([]).average,0);
  assert.equal(validateSnapshot({...example,projects:[]}).projects.length,0);
});

test('limits imported data and preserves user text as data', () => {
  assert.throws(()=>parseSnapshot(' '.repeat(2*1024*1024+1)), /2 MiB/);
  assert.throws(()=>validateSnapshot({...example,projects:Array(MAX_PROJECTS+1).fill(example.projects[0])}), /at most/);
  const data=structuredClone(example);data.projects[0].name='<img src=x onerror=alert(1)>';
  assert.equal(validateSnapshot(data).projects[0].name,data.projects[0].name);
});
