// Minimal, dependency-free Source Map v3 reader: just enough to answer
// "which original source file does generated (line, column) come from?".
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const B64_INDEX = new Int8Array(128).fill(-1);
for (let i = 0; i < B64.length; i++)
    B64_INDEX[B64.charCodeAt(i)] = i;
export function parseSourceMap(json) {
    const v = JSON.parse(json);
    if (typeof v !== "object" || v === null)
        throw new Error("source map is not an object");
    const m = v;
    if ("sections" in m)
        throw new Error("indexed source maps are not supported");
    if (m["version"] !== 3)
        throw new Error("only source map v3 is supported");
    const sources = m["sources"];
    const mappings = m["mappings"];
    if (!Array.isArray(sources) || !sources.every((s) => typeof s === "string" || s === null)) {
        throw new Error("source map has invalid sources");
    }
    if (typeof mappings !== "string")
        throw new Error("source map has invalid mappings");
    const sourceRoot = m["sourceRoot"];
    return {
        version: 3,
        sources: sources,
        mappings,
        ...(typeof sourceRoot === "string" && sourceRoot !== "" ? { sourceRoot } : {}),
    };
}
/**
 * Decoded mappings: for each generated line, a flat Int32Array of
 * [generatedColumn, sourceIndex, sourceLine] triples sorted by column (sourceIndex -1 = unmapped).
 */
export function decodeMappings(mappings, sourceCount) {
    const lines = [];
    let line = [];
    let genCol = 0;
    let src = 0;
    let srcLine = 0;
    let srcCol = 0;
    let name = 0;
    const fields = [];
    let value = 0;
    let shift = 0;
    const flushSegment = () => {
        if (fields.length === 0)
            return;
        genCol += fields[0] ?? 0;
        let s = -1;
        let sl = -1;
        if (fields.length >= 4) {
            src += fields[1] ?? 0;
            srcLine += fields[2] ?? 0;
            srcCol += fields[3] ?? 0;
            if (fields.length >= 5)
                name += fields[4] ?? 0;
            s = src >= 0 && src < sourceCount ? src : -1;
            sl = s >= 0 ? srcLine : -1;
        }
        else if (fields.length !== 1) {
            throw new Error("malformed mapping segment");
        }
        line.push(genCol, s, sl);
        fields.length = 0;
    };
    const flushLine = () => {
        flushSegment();
        // Segments are normally sorted already; sort defensively by column.
        const segs = [];
        for (let i = 0; i < line.length; i += 3)
            segs.push([line[i] ?? 0, line[i + 1] ?? -1, line[i + 2] ?? -1]);
        segs.sort((a, b) => a[0] - b[0]);
        lines.push(Int32Array.from(segs.flat()));
        line = [];
        genCol = 0;
    };
    for (let i = 0; i < mappings.length; i++) {
        const c = mappings.charCodeAt(i);
        if (c === 44 /* , */) {
            if (shift !== 0)
                throw new Error("truncated VLQ");
            flushSegment();
            continue;
        }
        if (c === 59 /* ; */) {
            if (shift !== 0)
                throw new Error("truncated VLQ");
            flushLine();
            continue;
        }
        const digit = c < 128 ? (B64_INDEX[c] ?? -1) : -1;
        if (digit < 0)
            throw new Error(`invalid base64 character in mappings at ${i}`);
        value += (digit & 31) * 2 ** shift;
        if (digit & 32) {
            shift += 5;
            if (shift > 30)
                throw new Error("VLQ value too large");
            continue;
        }
        const negative = value % 2 === 1;
        const magnitude = Math.floor(value / 2);
        fields.push(negative ? -magnitude : magnitude);
        value = 0;
        shift = 0;
    }
    if (shift !== 0)
        throw new Error("truncated VLQ");
    flushLine();
    return lines;
}
export const SEG = 3;
/** Index of the last segment on `segs` with column <= col, or -1. */
function lastAtOrBefore(segs, col) {
    let lo = 0;
    let hi = segs.length / SEG - 1;
    let found = -1;
    while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if ((segs[mid * SEG] ?? 0) <= col) {
            found = mid;
            lo = mid + 1;
        }
        else
            hi = mid - 1;
    }
    return found;
}
/** Source index at generated (line, column), both 0-based; -1 if unmapped. */
export function sourceIndexAt(lines, line, column) {
    // Walk back to earlier lines if this position precedes the first segment on its line.
    for (let l = line, col = column; l >= 0 && l >= line - 50; l--, col = Number.MAX_SAFE_INTEGER) {
        const segs = lines[l];
        if (!segs || segs.length === 0)
            continue;
        const i = lastAtOrBefore(segs, col);
        if (i >= 0)
            return segs[i * SEG + 1] ?? -1;
    }
    return -1;
}
/**
 * First mapped segment at or after generated (line, col) and no later than (endLine, endCol).
 * Used for a function's start so the mapped range can only shrink inward, never widen.
 */
export function firstMappedIn(lines, line, col, endLine, endCol) {
    for (let l = line; l <= endLine; l++) {
        const segs = lines[l];
        if (!segs)
            continue;
        for (let i = 0; i < segs.length / SEG; i++) {
            const c = segs[i * SEG] ?? 0;
            if (l === line && c < col)
                continue;
            if (l === endLine && c > endCol)
                return null;
            const src = segs[i * SEG + 1] ?? -1;
            if (src >= 0)
                return { src, line: segs[i * SEG + 2] ?? 0 };
        }
    }
    return null;
}
/** Last mapped segment at or before generated (endLine, endCol) and no earlier than (line, col). */
export function lastMappedIn(lines, line, col, endLine, endCol) {
    for (let l = endLine; l >= line; l--) {
        const segs = lines[l];
        if (!segs || segs.length === 0)
            continue;
        const top = l === endLine ? lastAtOrBefore(segs, endCol) : segs.length / SEG - 1;
        for (let i = top; i >= 0; i--) {
            const c = segs[i * SEG] ?? 0;
            if (l === line && c < col)
                return null;
            const src = segs[i * SEG + 1] ?? -1;
            if (src >= 0)
                return { src, line: segs[i * SEG + 2] ?? 0 };
        }
    }
    return null;
}
/** Offsets of each line start in `text` (UTF-16 code units, as V8 and source maps use). */
export function lineStarts(text) {
    const starts = [0];
    for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i);
        if (c === 10)
            starts.push(i + 1);
        else if (c === 13) {
            if (text.charCodeAt(i + 1) === 10)
                i++;
            starts.push(i + 1);
        }
    }
    return Int32Array.from(starts);
}
export function offsetToLineCol(starts, offset) {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if ((starts[mid] ?? 0) <= offset)
            lo = mid;
        else
            hi = mid - 1;
    }
    return [lo, offset - (starts[lo] ?? 0)];
}
