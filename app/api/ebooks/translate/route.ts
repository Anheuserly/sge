import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

const cache = new Map<string, string>();
const MAX_CACHE = 10000;
const DELIM = "\n@@@SGE_SEP@@@\n";

function cacheGet(key: string): string | undefined {
  return cache.get(key);
}

function cacheSet(key: string, val: string) {
  if (cache.size >= MAX_CACHE) {
    const first = cache.keys().next().value;
    if (first !== undefined) cache.delete(first);
  }
  cache.set(key, val);
}

async function googleTranslateRaw(text: string, targetLang: string): Promise<string> {
  const isHinglish = targetLang === "hinglish";
  const tl = isHinglish ? "hi" : targetLang;
  const dtParams = isHinglish ? "dt=t&dt=rm" : "dt=t";
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
    tl
  )}&${dtParams}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": "Mozilla/5.0",
      },
      body: new URLSearchParams({ q: text }).toString(),
      cache: "no-store",
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Google Translate HTTP ${res.status}`);
    }

    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) {
      return text;
    }

    if (isHinglish) {
      let roman = "";
      for (const part of data[0]) {
        if (Array.isArray(part) && part[0] === null && typeof part[2] === "string") {
          roman += part[2];
        }
      }
      if (roman.trim()) {
        return roman.trim();
      }
    }

    let out = "";
    for (const part of data[0]) {
      if (Array.isArray(part) && typeof part[0] === "string") {
        out += part[0];
      }
    }
    return out || text;
  } finally {
    clearTimeout(timer);
  }
}

async function myMemoryFallback(text: string, targetLang: string): Promise<string> {
  if (targetLang === "hinglish" || text.length > 480) {
    throw new Error("Fallback not applicable");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${encodeURIComponent(
      targetLang
    )}`;
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
    const data = (await res.json()) as { responseData?: { translatedText?: string } };
    const t = data?.responseData?.translatedText;
    if (!t || /MYMEMORY WARNING/i.test(t)) throw new Error("MyMemory quota");
    return t;
  } finally {
    clearTimeout(timer);
  }
}

async function translateSingleSafe(text: string, targetLang: string): Promise<string> {
  try {
    return await googleTranslateRaw(text, targetLang);
  } catch (err) {
    try {
      return await myMemoryFallback(text, targetLang);
    } catch {
      throw err;
    }
  }
}

async function translateBatch(items: { index: number; text: string }[], targetLang: string): Promise<string[]> {
  if (items.length === 0) return [];
  if (items.length === 1) {
    const t = await translateSingleSafe(items[0].text, targetLang);
    return [t];
  }

  const joined = items.map((i) => i.text).join(DELIM);
  try {
    const translated = await googleTranslateRaw(joined, targetLang);
    const parts = translated.split(/\s*@@@SGE_SEP@@@\s*/);
    if (parts.length === items.length) {
      return parts.map((p, idx) => (p.trim() ? p : items[idx].text));
    }
  } catch (err) {
    // If Google explicitly rejected/rate-limited this IP, propagate so client can use direct browser fallback
    if (err instanceof Error && /HTTP (403|429)/.test(err.message)) {
      throw err;
    }
  }

  // Fallback for delimiter mismatch: translate individually in parallel chunks of 6
  const results: string[] = new Array(items.length);
  const CONCURRENCY = 6;
  for (let i = 0; i < items.length; i += CONCURRENCY) {
    const slice = items.slice(i, i + CONCURRENCY);
    const settled = await Promise.all(
      slice.map(async (it) => {
        try {
          return await translateSingleSafe(it.text, targetLang);
        } catch {
          return it.text;
        }
      })
    );
    settled.forEach((val, offset) => {
      results[i + offset] = val;
    });
  }
  return results;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { targetLang?: unknown; segments?: unknown };
    const targetLang = typeof body.targetLang === "string" ? body.targetLang.trim() : "";
    if (!targetLang || (targetLang !== "hinglish" && !/^[a-zA-Z]{2,3}(-[a-zA-Z]{2,4})?$/.test(targetLang))) {
      return NextResponse.json({ error: "Invalid targetLang code." }, { status: 400 });
    }

    if (!Array.isArray(body.segments)) {
      return NextResponse.json({ error: "segments must be an array of strings." }, { status: 400 });
    }

    const segments = body.segments.slice(0, 150).map((s) => (typeof s === "string" ? s : ""));
    if (targetLang.toLowerCase() === "en") {
      return NextResponse.json({ translations: segments });
    }

    const translations = [...segments];
    const uncached: { index: number; text: string }[] = [];

    for (let i = 0; i < segments.length; i++) {
      const raw = segments[i];
      const trimmed = raw.trim();
      if (!trimmed || /^[\d\s.,:%+\-/*=<>()[\]|–—•✓×÷]+$/.test(trimmed)) {
        continue;
      }
      const key = `${targetLang}::${trimmed}`;
      const hit = cacheGet(key);
      if (hit !== undefined) {
        const lead = raw.match(/^\s*/)?.[0] || "";
        const trail = raw.match(/\s*$/)?.[0] || "";
        translations[i] = `${lead}${hit}${trail}`;
      } else {
        uncached.push({ index: i, text: trimmed });
      }
    }

    let batch: { index: number; text: string }[] = [];
    let batchLen = 0;

    const flush = async (b: { index: number; text: string }[]) => {
      if (b.length === 0) return;
      const out = await translateBatch(b, targetLang);
      for (let j = 0; j < b.length; j++) {
        const origRaw = segments[b[j].index];
        const lead = origRaw.match(/^\s*/)?.[0] || "";
        const trail = origRaw.match(/\s*$/)?.[0] || "";
        const val = out[j] || b[j].text;
        cacheSet(`${targetLang}::${b[j].text}`, val);
        translations[b[j].index] = `${lead}${val}${trail}`;
      }
    };

    for (const item of uncached) {
      const est = item.text.length + DELIM.length;
      if (batch.length > 0 && (batchLen + est > 2500 || batch.length >= 25)) {
        await flush(batch);
        batch = [];
        batchLen = 0;
      }
      batch.push(item);
      batchLen += est;
    }
    if (batch.length > 0) {
      await flush(batch);
    }

    return NextResponse.json({ translations });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Translation failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
