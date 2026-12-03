import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const inject = ['tools', 'skills'];
const skillDir = fileURLToPath(new URL('./skill/', import.meta.url));
const source = (id) => ({ id, tier: 'T5', path: 'skill/references/sources.md' });
const cases = new Map([
  ['SIM-101', '模拟日志缺少时间字段'],
  ['SIM-202', '模拟记录的复核状态未填写'],
]);
const qcRows = {
  daily: ['模拟日志时间字段', '模拟记录完整性'],
  monthly: ['模拟记录追溯', '模拟复核状态汇总'],
};

function triage({ code } = {}) {
  const label = typeof code === 'string' ? cases.get(code.trim().toUpperCase()) : undefined;
  return {
    conclusion: label ?? '没有匹配的教学样例，不推断含义。',
    confidence: label ? '仅对本仓库模拟样例有效' : '无匹配依据',
    sources: label ? [source('SIM01')] : [],
    next: label ? '对照模拟案例并补全练习记录。' : '仅可使用教学样例；真实设备请交由机构授权人员按正式资料与流程处理。',
  };
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function qcSheet({ mode, date } = {}) {
  if (mode !== 'daily' && mode !== 'monthly') throw new TypeError('请选择 daily 或 monthly。');
  const parsed = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date) : null;
  if (!parsed || !Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new TypeError('请输入有效的 YYYY-MM-DD 教学日期。');
  }
  const rows = qcRows[mode].map((item) => ({ item, basis: 'SIM02', status: '待复核（模拟）' }));
  const csv = [['教学日期', '模拟记录项', '出处', '练习状态'], ...rows.map(r => [date, r.item, r.basis, r.status])]
    .map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
  return { mode, date, rows, csv, sources: [source('SIM02')], note: '教学记录模板，不含设备检测阈值或放行判据。' };
}

const parameters = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const render = (text) => [{ type: 'text', text }];
const tools = [
  {
    name: 'training_triage', description: '按模拟编号查教学案例；不解释真实故障码。',
    parameters: parameters({ code: { type: 'string' } }), async execute(args) { return triage(args); },
    output: { schema: { type: 'object', additionalProperties: true }, render(_args, v) {
      return render(`**结论卡** ${v.conclusion}（${v.confidence}）\n\n**出处卡** ${v.sources.map(s => `[${s.id}] ${s.path}`).join('；') || '无匹配出处'}\n\n**下一步卡** ${v.next}`);
    } },
  },
  {
    name: 'training_qc_sheet', description: '生成日/月模拟质控记录模板与 CSV；仅接受教学日期。',
    parameters: parameters({ mode: { type: 'string', enum: ['daily', 'monthly'] }, date: { type: 'string' } }),
    async execute(args) { return qcSheet(args); },
    output: { schema: { type: 'object', additionalProperties: true }, render(_args, v) {
      return render(`${v.note}\n出处：[SIM02] ${v.sources[0].path}\n\n\`\`\`csv\n${v.csv}\`\`\``);
    } },
  },
];

export function apply(ctx) {
  for (const tool of tools) ctx.effect(() => ctx.tools.register(tool));
  ctx.effect(() => ctx.skills.register({
    name: 'ct-training-copilot', description: '可追溯的 CT 设备管理课堂模拟。',
    whenToUse: '请求明确属于 CT 课堂模拟或使用 SIM 教学编号。', source: 'custom',
    content: readFileSync(new URL('./skill/SKILL.md', import.meta.url), 'utf8'),
    resourceBase: { kind: 'directory', path: skillDir },
  }));
}
