const STOP_WORDS = new Set([
  "about","above","after","and","or","is","in","on","to","of","as","by","at","be","if","not","no","do","again","against","all","also","any","are","because","been","before","being","below","between","both","but","can","could","did","does","doing","down","during","each","few","for","from","further","had","has","have","having","here","how","into","its","itself","just","more","most","other","our","out","over","own","same","should","some","such","than","that","the","their","them","then","there","these","they","this","those","through","under","until","very","was","were","what","when","where","which","while","who","why","will","with","would","you","your",
  "ability","candidate","company","looking","my","resume","text","we","experience","including","job","knowledge","preferred","required","responsibilities","role","skills","strong","team","work","working","years"
]);

export function extractKeywords(source, limit = 40) {
  const tokens = String(source ?? "").normalize("NFKC").toLocaleLowerCase("en-IN").match(/[a-z][a-z0-9+#.-]*/g) ?? [];
  const counts = new Map();
  for (const token of tokens) {
    const normalized = token.replace(/^[.-]+|[.-]+$/g, "");
    if (normalized.length < 2 || STOP_WORDS.has(normalized) || /^\d+$/.test(normalized)) continue;
    counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
  }
  return [...counts].map(([term, count]) => ({ term, count }))
    .sort((a, b) => b.count - a.count || a.term.localeCompare(b.term))
    .slice(0, Math.max(0, limit));
}

export function analyzeKeywordCoverage(resumeText, jobDescription) {
  const resume = String(resumeText ?? "").trim();
  const job = String(jobDescription ?? "").trim();
  if (!resume || !job) throw new TypeError("Add both your resume text and the job description.");
  const keywords = extractKeywords(job);
  const resumeTerms = new Set(extractKeywords(resume, 10000).map((item) => item.term));
  const matched = keywords.filter((item) => resumeTerms.has(item.term)).map((item) => item.term);
  const missing = keywords.filter((item) => !resumeTerms.has(item.term)).map((item) => item.term);
  return {
    score: keywords.length ? Math.round((matched.length / keywords.length) * 100) : 0,
    matchedCount: matched.length,
    totalCount: keywords.length,
    matched,
    missing
  };
}
