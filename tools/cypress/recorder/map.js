// Coverage map format: one JSON file per spec (shard-friendly), merged into one map.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
export const FORMAT_VERSION = 2;
export function unionRanges(a, b) {
    const seen = new Map();
    for (const r of [...a, ...b])
        seen.set(`${r[0]}:${r[1]}`, [r[0], r[1]]);
    return [...seen.values()].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
}
export function unionFileRanges(a, b) {
    const out = { ...a };
    for (const [f, r] of Object.entries(b))
        out[f] = unionRanges(out[f] ?? [], r);
    return out;
}
function isStringArray(v) {
    return Array.isArray(v) && v.every((x) => typeof x === "string");
}
export function parseSpecCoverage(json) {
    const v = JSON.parse(json);
    if (typeof v !== "object" || v === null)
        throw new Error("not an object");
    const o = v;
    if (o["version"] !== FORMAT_VERSION)
        throw new Error(`unsupported version ${String(o["version"])}`);
    if (typeof o["spec"] !== "string" || !isStringArray(o["executed"]) || !isStringArray(o["loaded"])) {
        throw new Error("missing spec/executed/loaded");
    }
    if (typeof o["complete"] !== "boolean")
        throw new Error("missing complete");
    if (!isStringArray(o["scripts"]) || typeof o["hits"] !== "object" || o["hits"] === null) {
        throw new Error("missing scripts/hits");
    }
    return o;
}
/**
 * Merge per-spec files (and the scripts/ tables next to them) from one or more directories,
 * e.g. downloaded shard artifacts.
 */
export function mergeCoverageDirs(dirs) {
    const specs = {};
    const scripts = {};
    const commits = new Set();
    let recordedAt = "";
    for (const dir of dirs) {
        const tableDir = path.join(dir, "scripts");
        for (const name of existsSync(tableDir) ? readdirSync(tableDir).sort() : []) {
            if (!name.endsWith(".json"))
                continue;
            const t = JSON.parse(readFileSync(path.join(tableDir, name), "utf8"));
            if (t.version !== FORMAT_VERSION || typeof t.id !== "string")
                throw new Error(`bad script table ${name}`);
            if (typeof t.mapped !== "object" || t.mapped === null)
                throw new Error(`bad script table ${name}`);
            scripts[t.id] = {
                functions: unionFileRanges(scripts[t.id]?.functions ?? {}, t.files),
                mapped: unionFileRanges(scripts[t.id]?.mapped ?? {}, t.mapped),
            };
        }
        for (const name of readdirSync(dir).sort()) {
            if (!name.endsWith(".json"))
                continue;
            const c = parseSpecCoverage(readFileSync(path.join(dir, name), "utf8"));
            if (c.commit)
                commits.add(c.commit);
            if (c.recordedAt > recordedAt)
                recordedAt = c.recordedAt;
            const prev = specs[c.spec];
            // The same spec recorded twice (re-run, retry): union, and incomplete wins.
            const hits = { ...(prev?.hits ?? {}) };
            for (const [id, fr] of Object.entries(c.hits))
                hits[id] = unionFileRanges(hits[id] ?? {}, fr);
            specs[c.spec] = {
                executed: [...new Set([...(prev?.executed ?? []), ...c.executed])].sort(),
                loaded: [...new Set([...(prev?.loaded ?? []), ...c.loaded])].sort(),
                complete: (prev?.complete ?? true) && c.complete,
                scripts: [...new Set([...(prev?.scripts ?? []), ...c.scripts])].sort(),
                hits,
            };
        }
    }
    // A spec that references a script table we don't have can't use line-level data safely.
    for (const sp of Object.values(specs)) {
        if (sp.scripts.some((id) => !(id in scripts)))
            sp.complete = false;
    }
    return { version: FORMAT_VERSION, commits: [...commits].sort(), recordedAt, scripts, specs };
}
export function specFileName(spec) {
    return `${spec.replace(/[^A-Za-z0-9._-]+/g, "__")}.json`;
}
