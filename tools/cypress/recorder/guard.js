// Hung-spec guard, Node side. Usage in cypress.config:
//   setupNodeEvents(on, config) { return registerSpecGuard(on, config, { timingsFile: "spec-timings.json" }); }
// and import this package's "guard-support" entry first in the support file.
//
// Each spec gets a time budget of `multiplier` x its recorded median duration (at least
// `minSec`). A spec that runs past it is failed with a "[spec-timeout]" error, so the rest of
// the shard still runs instead of the whole job hitting its timeout.
// Fail-open: no timings file, an unknown spec, or any error means no budget (no guard).
import { readFileSync } from "node:fs";
import path from "node:path";
import { GUARD_EXPOSE_KEY, GUARD_TASK } from "./guard-protocol.js";
import { findRepoRoot } from "./plugin.js";
export { GUARD_EXPOSE_KEY, GUARD_TASK };
export function parseTimingsFile(json) {
    const v = JSON.parse(json);
    if (v.version !== 1 || typeof v.specs !== "object" || v.specs === null)
        throw new Error("unsupported timings file");
    const out = new Map();
    for (const [k, e] of Object.entries(v.specs)) {
        const o = e;
        if (typeof o.sec === "number" && Number.isFinite(o.sec) && o.sec >= 0 && typeof o.samples === "number") {
            out.set(k.replace(/\\/g, "/").replace(/^\.\//, ""), { sec: o.sec, samples: o.samples });
        }
    }
    return out;
}
/** Timings keys are JUnit names ("shop-e2e/src/e2e/a.cy.ts"); match a repo path on a segment suffix, longest wins. */
export function lookupTiming(timings, repoRelSpec) {
    const s = repoRelSpec.replace(/\\/g, "/").replace(/^\.\//, "");
    let best;
    for (const [k, v] of timings) {
        if ((s === k || s.endsWith(`/${k}`) || k.endsWith(`/${s}`)) && (!best || k.length > best[0].length))
            best = [k, v];
    }
    return best?.[1];
}
export function budgetFor(timings, repoRelSpec, opts = {}) {
    const t = lookupTiming(timings, repoRelSpec);
    if (!t || t.samples < (opts.minSamples ?? 2))
        return null;
    const multiplier = opts.multiplier ?? 3;
    let sec = Math.max(opts.minSec ?? 60, t.sec * multiplier);
    if (opts.maxSec !== undefined)
        sec = Math.min(sec, opts.maxSec);
    sec = Math.ceil(sec);
    return { budgetMs: sec * 1000, budgetSec: sec, medianSec: Math.round(t.sec * 10) / 10, multiplier };
}
export function registerSpecGuard(on, config, options = {}) {
    const log = options.log ?? ((m) => console.log(`[spec-guard] ${m}`));
    try {
        if (options.enabled === false || !options.timingsFile)
            return config;
        let timings;
        try {
            timings = parseTimingsFile(readFileSync(options.timingsFile, "utf8"));
        }
        catch (err) {
            log(`disabled: ${err instanceof Error ? err.message : String(err)}`);
            return config;
        }
        const repoRoot = options.repoRoot ?? findRepoRoot(config.projectRoot) ?? config.projectRoot;
        on("task", {
            [GUARD_TASK]: (arg) => {
                try {
                    if (typeof arg !== "string")
                        return null;
                    const rel = path.relative(repoRoot, path.resolve(config.projectRoot, arg));
                    return budgetFor(timings, rel, options);
                }
                catch {
                    return null;
                }
            },
        });
        config.expose = { ...(config.expose ?? {}), [GUARD_EXPOSE_KEY]: true };
        log(`on: ${timings.size} spec timings, budget ${options.multiplier ?? 3}x median (min ${options.minSec ?? 60}s)`);
        return config;
    }
    catch (err) {
        log(`disabled: ${err instanceof Error ? err.message : String(err)}`);
        return config;
    }
}
