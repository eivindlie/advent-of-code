const decode = (s: string): string =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

const stripTags = (s: string): string => s.replace(/<[^>]+>/g, "");

function articles(html: string): string[] {
  return [...html.matchAll(/<article class="day-desc">([\s\S]*?)<\/article>/g)].map((m) => m[1]!);
}

function convert(article: string): string {
  const blocks: string[] = [];
  let s = article.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, (_, code: string) => {
    blocks.push("```\n" + decode(stripTags(code)).replace(/\n+$/, "") + "\n```");
    return `\u0000${blocks.length - 1}\u0000`;
  });
  s = s
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (_, t: string) => `\n## ${stripTags(t).replace(/^[-\s]+|[-\s]+$/g, "")}\n\n`)
    .replace(/<code>([\s\S]*?)<\/code>/g, (_, c: string) => "`" + stripTags(c) + "`")
    .replace(/<em[^>]*>([\s\S]*?)<\/em>/g, "**$1**")
    .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, "[$2]($1)")
    .replace(/<li>/g, "\n- ")
    .replace(/<\/li>/g, "")
    .replace(/<\/p>|<\/ul>/g, "\n\n");
  s = decode(stripTags(s));
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => blocks[Number(i)]!);
  return s.replace(/\n{3,}/g, "\n\n").trim();
}

/** Har siden del 2? (Vises bare innlogget og etter at del 1 er løst.) */
export function hasPartTwo(html: string): boolean {
  return articles(html).length > 1;
}

/** Har en tidligere generert puzzle.md del 2? */
export function markdownHasPartTwo(md: string): boolean {
  return /^## Part Two$/m.test(md);
}

/** Alle `<article class="day-desc">` (del 1, og del 2 hvis synlig) som én markdown-fil. */
export function htmlToMarkdown(html: string): string {
  return articles(html).map(convert).join("\n\n---\n\n") + "\n";
}

/** Heuristikk: første kodeblokk etter «for example», ellers første kodeblokk i del 1. */
export function extractExample(html: string): string | undefined {
  const first = articles(html)[0];
  if (!first) return undefined;
  const m =
    first.match(/for example[\s\S]*?<pre><code>([\s\S]*?)<\/code><\/pre>/i) ??
    first.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/);
  return m ? decode(stripTags(m[1]!)).replace(/\n+$/, "") + "\n" : undefined;
}

/** Heuristikk: siste uthevede kode (`<code><em>42</em></code>`) per del – ofte eksempelsvaret. */
export function extractAnswerHints(html: string): [string | undefined, string | undefined] {
  const hint = (a: string | undefined): string | undefined => {
    if (!a) return undefined;
    const all = [...a.matchAll(/<code><em>([^<]+)<\/em><\/code>|<em><code>([^<]+)<\/code><\/em>/g)];
    const last = all.at(-1);
    return last ? decode(last[1] ?? last[2]!) : undefined;
  };
  const parts = articles(html);
  return [hint(parts[0]), hint(parts[1])];
}
