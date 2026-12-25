// Plate deduction: 24 of the 48 mirror gates are sealed by an engraving.
// Standing on the west plate shows three candidate pairings for the east
// plate. The engraving states a logical rule about rune shape and notch
// count; exactly one candidate satisfies it. Read the clue, deduce the
// true pairing, choose it (keys 1-3 or click). A wrong pairing costs
// energy and the gate stays shut — no guessing, the clue always decides.

const RUNES = ["wave", "peak", "sun", "leaf", "star", "drop"];
export const RUNE_GLYPH = { wave: "≈", peak: "▲", sun: "☀", leaf: "❧", star: "★", drop: "◆" };

// Deterministic per-gate puzzle so every player reads the same engraving.
function seeded(gateId, salt) {
  let x = (gateId * 2654435761 + salt * 40503) >>> 0;
  x ^= x << 13; x >>>= 0;
  x ^= x >> 17;
  x ^= x << 5; x >>>= 0;
  return x;
}

const RULES = [
  {
    id: "same-rune-more-notches",
    clue: (w) => `The true pair wears the same rune as this plate (${RUNE_GLYPH[w.rune]}) and carries MORE notches than it.`,
    test: (w, c) => c.rune === w.rune && c.notches > w.notches,
  },
  {
    id: "different-rune-same-notches",
    clue: (w) => `The true pair wears a DIFFERENT rune from this plate (${RUNE_GLYPH[w.rune]}) but the same number of notches.`,
    test: (w, c) => c.rune !== w.rune && c.notches === w.notches,
  },
  {
    id: "same-rune-fewer-notches",
    clue: (w) => `The true pair wears the same rune as this plate (${RUNE_GLYPH[w.rune]}) and carries FEWER notches than it.`,
    test: (w, c) => c.rune === w.rune && c.notches < w.notches,
  },
  {
    id: "different-rune-more-notches",
    clue: (w) => `The true pair wears a DIFFERENT rune from this plate (${RUNE_GLYPH[w.rune]}) and carries MORE notches than it.`,
    test: (w, c) => c.rune !== w.rune && c.notches > w.notches,
  },
];

// Build the puzzle for a deduction gate: the west plate's engraving, the
// rule, and three candidates of which exactly one satisfies the rule.
export function deductionFor(gate) {
  const west = {
    rune: RUNES[seeded(gate.id, 1) % RUNES.length],
    notches: 2 + (seeded(gate.id, 2) % 3), // 2..4, room above and below
  };
  const rule = RULES[seeded(gate.id, 3) % RULES.length];
  const otherRunes = RUNES.filter((r) => r !== west.rune);

  const correct = rule.id.startsWith("same-rune")
    ? { rune: west.rune, notches: west.notches + (rule.id.includes("more") ? 2 : -1) }
    : { rune: otherRunes[seeded(gate.id, 4) % otherRunes.length], notches: rule.id.includes("same-notches") ? west.notches : west.notches + 2 };

  // Two decoys that each break the rule in a different way.
  const decoyA = { rune: west.rune, notches: west.notches }; // same rune, same notches: breaks every rule
  const decoyB = rule.id.startsWith("same-rune")
    ? { rune: otherRunes[(seeded(gate.id, 5) + 1) % otherRunes.length], notches: correct.notches }
    : { rune: west.rune, notches: correct.notches === west.notches ? west.notches + 2 : west.notches };

  const candidates = [correct, decoyA, decoyB];
  // Rotate deterministically so the answer is not always first.
  const rot = seeded(gate.id, 6) % 3;
  const ordered = candidates.slice(rot).concat(candidates.slice(0, rot));
  const answerIndex = ordered.indexOf(correct);

  return {
    gateId: gate.id,
    west,
    ruleId: rule.id,
    clue: rule.clue(west),
    candidates: ordered,
    answerIndex,
  };
}

export function checkCandidate(puzzle, index) {
  return index === puzzle.answerIndex;
}

// Proof helper used by the playtest: count candidates satisfying the rule.
export function satisfyingCount(puzzle) {
  const rule = RULES.find((r) => r.id === puzzle.ruleId);
  return puzzle.candidates.filter((c) => rule.test(puzzle.west, c)).length;
}

export function candidateLabel(c) {
  return `${RUNE_GLYPH[c.rune]} ${c.rune} · ${c.notches} notches`;
}
