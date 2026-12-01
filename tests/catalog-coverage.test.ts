import test from "node:test";
import assert from "node:assert/strict";
import catalog from "../data/clubs.json";
import guides from "../data/campus-guides.json";
import audit from "../docs/catalog-expansion-audit.json";
import { validateCatalog } from "../lib/catalog";
import { lexicalCandidates } from "../lib/finder";

test("catalog covers the complete audited directory with unique, source-backed records", () => {
  const records = validateCatalog(catalog);
  assert.equal(records.length, audit.totalListings);
  assert.equal(audit.directoryDistinctRecords, 620);
  assert.equal(audit.directoryRecordIds.length, 620);
  const ids = new Set(records.map((record) => record.id));
  for (const record of audit.directoryRecordIds)
    assert.ok(ids.has(record.id), record.name);
  assert.equal(guides.length, 38);
  assert.ok(
    guides.every(
      (guide) => guide.status === 200 && guide.url.startsWith("https://"),
    ),
  );
  assert.ok(
    guides.some(
      (guide) =>
        guide.suppliedStatus === 404 && guide.url.includes("/academics/"),
    ),
  );
  for (const record of records) {
    assert.ok(record.entryType);
    assert.equal(record.memberCount, null);
    assert.ok(record.imagePath);
  }
});

test("new club and program names are independently discoverable without inventing IDs", () => {
  for (const record of catalog) {
    assert.ok(
      lexicalCandidates(catalog, `I want ${record.name}.`, 3).some(
        (candidate) => candidate.id === record.id,
      ),
      record.name,
    );
  }
});
