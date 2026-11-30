// Offline research reference envelope. No fetching, authorization, or training.
const LANES = new Set(["academic","education","science","history","law","current-events","general"]);
const MAX_RECORDS = 25;
function bounded(value, max) {
  if (typeof value !== "string" || !value.trim() || value.length > max || /[\u0000-\u001f\u007f]/u.test(value)) throw Error("INVALID_TEXT");
  return value.trim();
}
function publicUrl(value) {
  const raw = bounded(value, 2048);
  const url = new URL(raw);
  // This is a reference syntax check, NOT a network destination allowlist.
  if (url.protocol !== "https:" || url.username || url.password || url.port) throw Error("INVALID_URL");
  return url.href;
}
function timestamp(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) throw Error("INVALID_TIMESTAMP");
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || date.toISOString() !== value) throw Error("INVALID_TIMESTAMP");
  return value;
}
export function prepareResearchReferences({lane, records} = {}) {
  if (!LANES.has(lane) || !Array.isArray(records) || records.length > MAX_RECORDS) throw Error("INVALID_BATCH");
  const ids = new Set();
  const references = records.map(row => {
    if (!row || typeof row !== "object" || Array.isArray(row)) throw Error("INVALID_RECORD");
    const id = bounded(row.id, 96);
    if (!/^[a-zA-Z0-9_.:-]+$/.test(id) || ids.has(id)) throw Error("INVALID_OR_DUPLICATE_ID");
    ids.add(id);
    return Object.freeze({
      id, title: bounded(row.title, 300), url: publicUrl(row.url),
      publisher: bounded(row.publisher, 160),
      observedAtClaim: timestamp(row.observedAt),
      excerpt: bounded(row.excerpt, 1200),
      evidenceStatus: "unverified-source-statement",
      provenanceAuthenticated: false, trainingEligible: false
    });
  });
  return Object.freeze({
    schema: "plera-research-reference-v1", lane,
    references: Object.freeze(references),
    networkUsed: false, sourceFetched: false, authorityGranted: false,
    trainingEligible: false, memoryWritten: false
  });
}
