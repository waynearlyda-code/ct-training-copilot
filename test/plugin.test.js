import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apply } from '../index.js';

const tools = new Map();
const skills = [];
apply({ effect: fn => fn(), tools: { register: t => tools.set(t.name, t) }, skills: { register: s => skills.push(s) } });
const registry = readFileSync(new URL('../skill/references/sources.md', import.meta.url), 'utf8');
test('registers two tools and the classroom skill', () => {
  assert.deepEqual([...tools.keys()], ['training_triage', 'training_qc_sheet']);
  assert.equal(skills[0].name, 'ct-training-copilot');
  assert.match(skills[0].content, /结论卡.*出处卡.*下一步卡/);
});
test('known case has traceable evidence and renders three cards', async () => {
  const tool = tools.get('training_triage');
  const args = { code: 'SIM-101' };
  const value = await tool.execute(args);
  assert.deepEqual(value, await tool.execute(args));
  assert.match(value.conclusion, /时间/);
  assert.match(registry, new RegExp(`^## ${value.sources[0].id}`, 'm'));
  assert.match(tool.output.render(args, value)[0].text, /结论卡[\s\S]*出处卡[\s\S]*下一步卡/);
});
test('unknown input is not interpreted or echoed', async () => {
  const value = await tools.get('training_triage').execute({ code: 'OTHER-ID' });
  assert.deepEqual(value.sources, []);
  assert.match(value.next, /授权人员/);
  assert.doesNotMatch(JSON.stringify(value), /OTHER-ID/);
});
test('date-stable daily and monthly exports and invalid date rejection', async () => {
  const tool = tools.get('training_qc_sheet');
  const args = { mode: 'daily', date: '2026-01-15' };
  const daily = await tool.execute(args);
  const monthly = await tool.execute({ ...args, mode: 'monthly' });
  assert.deepEqual(daily, await tool.execute(args));
  assert.notEqual(daily.csv, monthly.csv);
  for (const v of [daily, monthly]) {
    assert.match(registry, new RegExp(`^## ${v.sources[0].id}`, 'm'));
    assert.equal(v.csv.trim().split('\r\n').length, v.rows.length + 1);
  }
  await assert.rejects(tool.execute({ ...args, date: '2026-02-30' }), TypeError);
  await assert.rejects(tool.execute({ ...args, date: '=1+1' }), TypeError);
});
