// 从 main 分支的 book/ 生成本站数据：data/index.json（标题、说人话、标签）和 data/<节号>.json（各栏全文）。
// 最后生成 sw.js，里面的版本号由全站文件内容算出，所以只改了页面也要跑一遍。
// 用法：node build.mjs <main 分支的检出目录>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

if (!process.argv[2]) throw new Error('用法：node build.mjs <main 分支的检出目录>');
const src = resolve(process.argv[2]);
const out = resolve(dirname(fileURLToPath(import.meta.url)), 'data');
const { readBook, stripBackLink, COST_W, ratioOf } = await import(pathToFileURL(resolve(src, 'tools/lib/book.mjs')));

const FIELDS = { 成本: 'cost', 说人话: 'plain', 收益: 'gain', 来源: 'source', 备注: 'note' };
const sections = [], items = [];
mkdirSync(out, { recursive: true });

for (const file of readBook().bookFiles) {
  const md = stripBackLink(readFileSync(resolve(src, file), 'utf8').replace(/\r\n/g, '\n'));
  const [, no, name] = md.match(/^# (\d+)\. (.+)$/m);
  const s = Number(no), full = {};
  for (const block of md.split(/^### /m).slice(1)) {
    const [, n, title] = block.match(/^(\d+)\. (.+)/);
    const where = `第 ${s} 节第 ${n} 条`;
    const tag = block.match(/<!-- 成本标签: 钱=(\S+) 时间=(\S+) 毅力=(\S+) 收益=(\S+) 口径=(\S+)/);
    const grade = block.match(/^- 证据等级：\s*([ABC])/m)?.[1];
    if (!tag || !grade) throw new Error(`${where} 缺成本标签或证据等级`);
    const [, m, t, w, level, kind] = tag;
    const cost = COST_W.money[m] + COST_W.time[t] + COST_W.will[w];
    if (Number.isNaN(cost)) throw new Error(`${where} 成本标签的值不认识`);
    const d = {};
    for (const [zh, key] of Object.entries(FIELDS)) {
      d[key] = block.match(new RegExp(`^- ${zh}：(.*)$`, 'm'))?.[1].trim() ?? '';
    }
    const { plain, ...rest } = d;
    full[n] = rest;
    items.push({ s, n: Number(n), title: title.trim(), plain, m, t, w, level, kind, grade, ratio: ratioOf(cost, level) });
  }
  sections.push({ s, name, file, count: Object.keys(full).length });
  writeFileSync(resolve(out, `${s}.json`), JSON.stringify(full));
}

const git = (...a) => execFileSync('git', ['-C', src, ...a]).toString().trim();
const built = { commit: git('rev-parse', 'HEAD'), date: git('log', '-1', '--format=%cs') };
writeFileSync(resolve(out, 'index.json'), JSON.stringify({ built, sections, items }));

const site = resolve(out, '..');
const files = ['index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'data/index.json', ...sections.map(s => `data/${s.s}.json`)];
const template = readFileSync(resolve(site, 'sw.template.js'), 'utf8');
const hash = createHash('sha256').update(template);
for (const f of files) hash.update(f).update(readFileSync(resolve(site, f)));
const version = hash.digest('hex').slice(0, 12);
writeFileSync(resolve(site, 'sw.js'), template
  .replace('__VERSION__', () => version)
  .replace('__FILES__', () => JSON.stringify(['./', ...files])));

const top = items.filter(i => i.ratio === '极高').length;
console.log(`${sections.length} 节，${items.length} 条，性价比极高 ${top} 条，正文版本 ${built.date}`);
