// Транслитерация RU→latin для авто-слага напитка (адрес /menu/<cat>/<slug>).
const MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i',
  й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't',
  у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y',
  ь: '', э: 'e', ю: 'yu', я: 'ya',
};

export function slugify(name: string): string {
  const lower = (name || '').toLowerCase().trim();
  let out = '';
  for (const ch of lower) {
    if (MAP[ch] !== undefined) out += MAP[ch];
    else if (/[a-z0-9]/.test(ch)) out += ch;
    else if (/[\s\-_]/.test(ch)) out += '-';
    // остальное (знаки, эмодзи) выкидываем
  }
  out = out.replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  return out || 'drink';
}
