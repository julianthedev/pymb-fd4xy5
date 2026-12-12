// Turns a served script URL into repo-relative source files using its source map.
// Network: only GETs to the app's own origin (the Cypress baseUrl). Nothing else.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { decodeMappings, firstMappedIn, lastMappedIn, lineStarts, SEG, offsetToLineCol, parseSourceMap, sourceIndexAt, } from "./sourcemap.js";
const SKIP_DIRS = new Set(["node_modules", ".git", ".nx", ".cache", ".turbo", "coverage", "target", ".pnpm-store"]);
const MAX_WALK_DIRS = 100_000;
const DEFAULT_MAX_BYTES = 50 * 1024 * 1024;
export function defaultFetchText(maxBytes) {
    return async (url) => {
        const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15_000) });
        if (!res.ok)
            return null;
        const len = Number(res.headers.get("content-length") ?? 0);
        if (len > maxBytes)
            throw new Error(`response too large: ${url}`);
        const text = await res.text();
        if (text.length > maxBytes)
            throw new Error(`response too large: ${url}`);
        return text;
    };
}
function toRanges(sorted) {
    const out = [];
    for (const n of sorted) {
        const last = out.at(-1);
        if (last && n === last[1] + 1)
            last[1] = n;
        else
            out.push([n, n]);
    }
    return out;
}
export class ScriptResolver {
    opts;
    cache = new Map();
    walked = null;
    fileExists = new Map();
    fetchText;
    repoRoot;
    constructor(opts) {
        this.opts = opts;
        this.repoRoot = path.resolve(opts.repoRoot);
        this.fetchText = opts.fetchText ?? defaultFetchText(opts.maxBytes ?? DEFAULT_MAX_BYTES);
    }
    resolve(url) {
        let p = this.cache.get(url);
        if (!p) {
            p = this.load(url).catch(() => null);
            this.cache.set(url, p);
        }
        return p;
    }
    allowed(u) {
        return (u.protocol === "http:" || u.protocol === "https:") && u.origin === this.opts.allowedOrigin;
    }
    async load(url) {
        const scriptUrl = new URL(url);
        if (!this.allowed(scriptUrl))
            return null;
        const text = await this.fetchText(scriptUrl.href);
        if (text === null)
            return null;
        const servedRoot = this.findServedRoot(scriptUrl.pathname, text);
        if (servedRoot === null)
            return null;
        const { json, mapPath } = await this.loadMap(scriptUrl, text);
        if (json === null)
            return null;
        const map = parseSourceMap(json);
        // Sources resolve relative to the map file's directory on disk.
        const mapDir = path.join(servedRoot, path.posix.dirname(mapPath));
        const sourceFiles = map.sources.map((s) => (s === null ? null : this.toRepoPath(mapDir, map.sourceRoot, s)));
        const lines = decodeMappings(map.mappings, map.sources.length);
        const starts = lineStarts(text);
        const files = [...new Set(sourceFiles.filter((f) => f !== null))].sort();
        const perFile = new Map();
        for (const segs of lines) {
            for (let i = 0; i < segs.length; i += SEG) {
                const f = sourceFiles[segs[i + 1] ?? -1];
                if (!f)
                    continue;
                let set = perFile.get(f);
                if (!set)
                    perFile.set(f, (set = new Set()));
                set.add((segs[i + 2] ?? 0) + 1);
            }
        }
        const mappedLines = {};
        for (const [f, set] of perFile)
            mappedLines[f] = toRanges([...set].sort((a, b) => a - b));
        return {
            url,
            mappedLines,
            id: createHash("sha256").update(text).digest("hex").slice(0, 16),
            files,
            fileAt(offset) {
                const [line, col] = offsetToLineCol(starts, offset);
                const idx = sourceIndexAt(lines, line, col);
                return idx >= 0 ? (sourceFiles[idx] ?? null) : null;
            },
            rangeAt(start, end) {
                if (end <= start)
                    return null;
                const [l0, c0] = offsetToLineCol(starts, start);
                const [l1, c1] = offsetToLineCol(starts, end - 1);
                // Innermost mapped tokens of the function: the range can only shrink.
                const a = firstMappedIn(lines, l0, c0, l1, c1);
                const b = lastMappedIn(lines, l0, c0, l1, c1);
                if (!a || !b || a.src !== b.src || b.line < a.line)
                    return null;
                // The code at the function's start must come from the same file (no borrowed tokens).
                if (sourceIndexAt(lines, l0, c0) !== a.src)
                    return null;
                const file = sourceFiles[a.src];
                return file ? { file, startLine: a.line + 1, endLine: b.line + 1 } : null;
            },
        };
    }
    async loadMap(scriptUrl, text) {
        const tail = text.slice(-4096);
        const matches = [...tail.matchAll(/\/\/[#@][ \t]*sourceMappingURL=([^\s'"]+)[ \t]*$/gm)];
        const ref = matches.at(-1)?.[1];
        if (ref?.startsWith("data:")) {
            const m = /^data:application\/json(?:;charset=[\w-]+)?;base64,([A-Za-z0-9+/=]+)$/.exec(ref);
            return { json: m?.[1] ? Buffer.from(m[1], "base64").toString("utf8") : null, mapPath: scriptUrl.pathname };
        }
        // External map: same origin only. Without a comment (Vite "hidden"), try <script>.map.
        const mapUrl = new URL(ref ?? `${scriptUrl.pathname}.map`, scriptUrl);
        if (!this.allowed(mapUrl))
            return { json: null, mapPath: "" };
        return { json: await this.fetchText(mapUrl.href), mapPath: mapUrl.pathname };
    }
    /** Map a source-map `sources` entry to a repo-relative path of a file that exists. */
    toRepoPath(mapDir, sourceRoot, source) {
        if (source.includes("\0") || /^[a-z][\w+.-]*:/i.test(source))
            return null; // virtual modules, URLs
        if (sourceRoot && /^[a-z][\w+.-]*:/i.test(sourceRoot))
            return null;
        const abs = path.resolve(mapDir, sourceRoot ?? "", source);
        const rel = path.relative(this.repoRoot, abs);
        if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel))
            return null;
        const posix = rel.split(path.sep).join("/");
        if (posix.split("/").includes("node_modules"))
            return null;
        let ok = this.fileExists.get(abs);
        if (ok === undefined) {
            ok = existsSync(abs) && statSync(abs).isFile();
            this.fileExists.set(abs, ok);
        }
        return ok ? posix : null;
    }
    /**
     * Find the directory being served: the one where <dir><urlPath> exists on disk with the
     * exact same content we fetched. Content equality avoids guessing between apps.
     */
    findServedRoot(urlPath, text) {
        const rel = decodeURIComponent(urlPath).replace(/^\/+/, "");
        if (rel.split("/").includes(".."))
            return null;
        const dirs = this.opts.serveDirs?.map((d) => path.resolve(this.repoRoot, d)) ?? this.walk();
        for (const dir of dirs) {
            const file = path.join(dir, rel);
            try {
                if (readFileSync(file, "utf8") === text)
                    return dir;
            }
            catch {
                // not here
            }
        }
        return null;
    }
    walk() {
        if (this.walked)
            return this.walked;
        const out = [];
        const queue = [this.repoRoot];
        for (let i = 0; i < queue.length && out.length < MAX_WALK_DIRS; i++) {
            const dir = queue[i];
            out.push(dir);
            let entries;
            try {
                entries = readdirSync(dir, { withFileTypes: true });
            }
            catch {
                continue;
            }
            for (const e of entries) {
                if (e.isDirectory() && !SKIP_DIRS.has(e.name))
                    queue.push(path.join(dir, e.name));
            }
        }
        this.walked = out;
        return out;
    }
}
