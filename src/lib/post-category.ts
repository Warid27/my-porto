/**
 * A short topic label for a blog post ("Teknologi", "Kesehatan", ...), used on cover cards,
 * post cards and as the article section in structured data. The blog's posts rarely carry
 * tags, so the label comes from simple word lists over the title, tags and focus keyword.
 */

export interface Category {
  /** Shown to readers, in Indonesian like the posts. */
  label: string;
  /** Stable id for CSS and filters. */
  id: string;
}

const RULES: { id: string; label: string; words: RegExp }[] = [
  {
    id: 'ai',
    label: 'AI',
    words: /\b(ai|a\.i\.|kecerdasan buatan|artificial intelligence|llm|gpt|chatgpt|claude|gemini|mcp|model context protocol|machine learning|prompt|agen ai|agent)\b/i,
  },
  {
    id: 'teknologi',
    label: 'Teknologi',
    words: /\b(coding|kode|program(ming|mer)?|pemrograman|developer|web|aplikasi|software|laptop|komputer|gadget|smartphone|hp|javascript|python|teknologi|digital|internet|cloud|data|keamanan siber|startup)\b/i,
  },
  {
    id: 'karier',
    label: 'Karier',
    words: /\b(loker|lowongan|karier|karir|kerja|pekerjaan|rekrutmen|interview|wawancara|cv|gaji|freelance|bisnis|usaha|umkm)\b/i,
  },
  {
    id: 'kesehatan',
    label: 'Kesehatan',
    words: /\b(sehat|kesehatan|air putih|minum|sarapan|tidur|olahraga|gizi|nutrisi|diet|mental|stres)\b/i,
  },
  {
    id: 'kuliner',
    label: 'Kuliner',
    words: /\b(nasi goreng|resep|masak|kuliner|makanan|kopi|kopi susu|teh|minuman|gula aren|camilan|jajanan)\b/i,
  },
  {
    id: 'gaya-hidup',
    label: 'Gaya Hidup',
    words: /\b(sepatu|fashion|mode|gaya|outfit|sneakers?|tren|lifestyle|traveling|wisata|hobi)\b/i,
  },
  {
    id: 'belajar',
    label: 'Belajar',
    words: /\b(belajar|kuliah|mahasiswa|sekolah|pelajar|siswa|panduan|tips|cara)\b/i,
  },
];

const FALLBACK: Category = { id: 'catatan', label: 'Catatan' };

export function categoryOf(post: { title: string; tags?: string[]; keyword?: string }): Category {
  // The focus keyword and tags count double: they say what the post is about more directly.
  const strong = [post.keyword ?? '', ...(post.tags ?? [])].join(' · ');
  const count = (text: string, words: RegExp) => text.match(new RegExp(words.source, 'gi'))?.length ?? 0;
  let best: { rule: (typeof RULES)[number]; score: number } | null = null;
  for (const rule of RULES) {
    const score = count(post.title, rule.words) + 2 * count(strong, rule.words);
    if (score > 0 && (!best || score > best.score)) best = { rule, score };
  }
  return best ? { id: best.rule.id, label: best.rule.label } : FALLBACK;
}
