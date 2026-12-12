// Node side. Usage in cypress.config:
//   setupNodeEvents(on, config) { return registerCoverage(on, config); }
// Never throws into Cypress: on any problem the spec is recorded as incomplete,
// and the selection engine runs it unconditionally.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { FORMAT_VERSION, specFileName, unionFileRanges } from "./map.js";
import { ScriptResolver } from "./resolver.js";
import { EXPOSE_KEY, TASK } from "./protocol.js";
export function findRepoRoot(start) {
    let dir = path.resolve(start);
    for (;;) {
        if (existsSync(path.join(dir, ".git")))
            return dir;
        const parent = path.dirname(dir);
        if (parent === dir)
            return null;
        dir = parent;
    }
}
function currentCommit(repoRoot) {
    const env = process.env["GITHUB_SHA"];
    if (env && /^[0-9a-f]{40}$/.test(env))
        return env;
    try {
        const out = execFileSync("git", ["rev-parse", "HEAD"], { cwd: repoRoot, encoding: "utf8", timeout: 5000, stdio: ["ignore", "pipe", "ignore"] });
        return /^[0-9a-f]{40}$/.test(out.trim()) ? out.trim() : null;
    }
    catch {
        return null;
    }
}
function isPayload(v) {
    if (typeof v !== "object" || v === null)
        return false;
    const o = v;
    return (typeof o["spec"] === "string" &&
        typeof o["browser"] === "string" &&
        Array.isArray(o["scripts"]) &&
        o["scripts"].every((s) => typeof s === "object" &&
            s !== null &&
            typeof s["url"] === "string" &&
            Array.isArray(s["fns"])));
}
export function registerCoverage(on, config, options = {}) {
    const log = options.log ?? ((m) => console.log(`[coverage] ${m}`));
    if (options.enabled === false)
        return config;
    if (!config.baseUrl) {
        log("disabled: no baseUrl configured");
        return config;
    }
    const repoRoot = path.resolve(options.repoRoot ?? findRepoRoot(config.projectRoot) ?? config.projectRoot);
    const outDir = path.resolve(options.outDir ?? process.env["COVERAGE_MAP_DIR"] ?? path.join(config.projectRoot, "coverage-map"));
    const commit = currentCommit(repoRoot);
    const resolver = new ScriptResolver({
        repoRoot,
        allowedOrigin: new URL(config.baseUrl).origin,
        ...(options.serveDirs ? { serveDirs: options.serveDirs } : {}),
        ...(options.fetchText ? { fetchText: options.fetchText } : {}),
    });
    const specs = new Map();
    const tables = new Map();
    const tableKey = (t) => JSON.stringify(Object.entries(t).sort());
    // Union of every function seen per script; rewritten only when it grows
    // (lazily compiled functions can appear in later tests).
    const updateTable = (id, urlPath, add, mapped) => {
        const prev = tables.get(id);
        const files = unionFileRanges(prev?.files ?? {}, add);
        if (prev && tableKey(prev.files) === tableKey(files))
            return;
        const t = { version: FORMAT_VERSION, id, path: urlPath, files, mapped };
        tables.set(id, t);
        const dir = path.join(outDir, "scripts");
        mkdirSync(dir, { recursive: true });
        writeFileSync(path.join(dir, `${id}.json.tmp`), `${JSON.stringify(t)}\n`);
        renameSync(path.join(dir, `${id}.json.tmp`), path.join(dir, `${id}.json`));
    };
    const record = async (p) => {
        const spec = path
            .relative(repoRoot, path.resolve(config.projectRoot, p.spec))
            .split(path.sep)
            .join("/");
        let st = specs.get(spec);
        if (!st) {
            st = {
                executed: new Set(),
                loaded: new Set(),
                problems: new Set(),
                scripts: new Set(),
                hits: new Map(),
                browser: p.browser,
                write: Promise.resolve(),
            };
            specs.set(spec, st);
        }
        if (p.error)
            st.problems.add(`browser: ${p.error.slice(0, 200)}`);
        for (const s of p.scripts) {
            const resolved = await resolver.resolve(s.url);
            if (!resolved) {
                st.problems.add(`unmapped script: ${new URL(s.url).pathname}`);
                continue;
            }
            for (const f of resolved.files)
                st.loaded.add(f);
            st.scripts.add(resolved.id);
            // Every bundled file appears in the table, even with no functions: then all its code is top level.
            const all = Object.fromEntries(resolved.files.map((f) => [f, []]));
            const hit = {};
            for (let i = 0; i + 2 < s.fns.length; i += 3) {
                const start = s.fns[i];
                const end = s.fns[i + 1];
                const executed = s.fns[i + 2] === 1;
                if (typeof start !== "number" || typeof end !== "number")
                    continue;
                if (executed) {
                    const f = resolved.fileAt(start);
                    if (f)
                        st.executed.add(f);
                }
                const r = resolved.rangeAt(start, end);
                if (!r)
                    continue; // unsure: lines fall back to the enclosing scope (safe)
                const lr = [r.startLine, r.endLine];
                (all[r.file] ??= []).push(lr);
                if (executed)
                    (hit[r.file] ??= []).push(lr);
            }
            st.hits.set(resolved.id, unionFileRanges(st.hits.get(resolved.id) ?? {}, hit));
            updateTable(resolved.id, new URL(s.url).pathname, all, resolved.mappedLines);
        }
        const doc = {
            version: FORMAT_VERSION,
            spec,
            executed: [...st.executed].sort(),
            loaded: [...st.loaded].sort(),
            complete: st.problems.size === 0,
            scripts: [...st.scripts].sort(),
            hits: Object.fromEntries([...st.hits].sort(([a], [b]) => a.localeCompare(b))),
            problems: [...st.problems].sort(),
            commit,
            recordedAt: new Date().toISOString(),
            browser: st.browser,
        };
        // Write after every test so no Cypress event hook is needed (after:spec allows only one listener).
        st.write = st.write.then(() => {
            mkdirSync(outDir, { recursive: true });
            const file = path.join(outDir, specFileName(spec));
            writeFileSync(`${file}.tmp`, `${JSON.stringify(doc, null, 2)}\n`);
            renameSync(`${file}.tmp`, file);
        });
        await st.write;
    };
    on("task", {
        async [TASK](arg) {
            try {
                if (isPayload(arg))
                    await record(arg);
                else
                    log("ignored malformed payload");
            }
            catch (err) {
                log(`failed to record: ${err instanceof Error ? err.message : String(err)}`);
            }
            return null; // cy.task requires a non-undefined value
        },
    });
    // Tell the support file it may run. Cypress 16 replaced `env` with `expose`.
    const major = Number((config.version ?? "16").split(".")[0]);
    if (major >= 16 || "expose" in config)
        config.expose = { ...config.expose, [EXPOSE_KEY]: true };
    else
        config.env = { ...config.env, [EXPOSE_KEY]: true };
    log(`recording to ${path.relative(process.cwd(), outDir) || "."}`);
    return config;
}
