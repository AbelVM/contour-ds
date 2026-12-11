/**
 * The attribute/property reference table — one derivation, two readers.
 *
 * `tools/gen-attr-tables.mjs` renders this HTML into §22 of the guide, and
 * `tools/check-attr-tables.mjs` re-derives the same rows from src/css to hold
 * the published table current. Both call the functions here so the generator
 * and its freshness check cannot disagree about what a block's attributes are
 * (the failure R26-34 measured: the generator ran in no lane, and the table
 * drifted to 211 blocks while the contract grew past it).
 *
 * @module
 */

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * The blocks the table lists: those with at least one real (non-empty)
 * attribute or a boolean attribute. Blocks with neither are omitted.
 */
export function meaningfulBlocks(blocks) {
  return (blocks || []).filter((b) => {
    const r = attrRow(b);
    return r.attrs.length > 0 || r.bools.length > 0;
  });
}

/**
 * One block's row as normalized arrays. Slots named "" publish as "(default)".
 * The order is the contract's order; the check compares it verbatim.
 */
export function attrRow(b) {
  return {
    name: b.name,
    attrs: (b.attributes || []).filter((a) => a !== ""),
    bools: b.booleanAttributes || [],
    slots: (b.slots || []).map((s) => (s === "" ? "(default)" : s)),
    parts: b.parts || [],
  };
}

const cell = (arr) => (arr.length ? arr.map((a) => `<code>${esc(a)}</code>`).join(", ") : "—");

/**
 * The full table HTML, byte-for-byte what the generator publishes. Trailing
 * whitespace is stripped per line so html-validate passes.
 */
export function renderAttrTables(blocks) {
  const meaningful = meaningfulBlocks(blocks);
  const rows = meaningful.map((b) => {
    const r = attrRow(b);
    return `
    <tr>
      <td><code>${esc(r.name)}</code></td>
      <td>${cell(r.attrs)}</td>
      <td>${cell(r.bools)}</td>
      <td>${cell(r.slots)}</td>
      <td>${cell(r.parts)}</td>
    </tr>
  `;
  });

  const html = `
          <div class="c-panel">
            <div class="c-panel__head">
              <div>
                <h3 class="c-panel__title">Attribute &amp; property reference</h3>
                <p class="ds-panel__prose">
                  Every attribute, boolean attribute, slot and part declared by each block,
                  counted from <code class="c-kbd">dist/contour.components.json</code>.
                  Boolean attributes are set by presence; all others take a string value.
                  Blocks with no declared attributes are omitted.
                </p>
              </div>
            </div>
            <div class="c-panel__body">
              <div class="c-table-wrap" role="region" aria-label="Component attribute reference" tabindex="0">
                <table class="c-table">
                  <caption>Component attribute reference (${meaningful.length} blocks)</caption>
                  <thead>
                    <tr>
                      <th>Block</th>
                      <th>Attributes</th>
                      <th>Boolean attributes</th>
                      <th>Slots</th>
                      <th>Parts</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rows.join("")}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
`;
  return html.split("\n").map((line) => line.replace(/\s+$/, "")).join("\n");
}