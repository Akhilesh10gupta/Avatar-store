import fs from "fs";
import os from "os";
import path from "path";
import type { Game } from "./firestore";

const DEFAULT_GITHUB_REPO = "Akhilesh10gupta/Avatar-store";
const DEFAULT_GITHUB_BRANCH = "main";
const BACKUP_REL_PATH = "data/games-backup.json";

export function getRuntimeBackupPath(): string {
    return path.join(os.tmpdir(), "games-backup.json");
}

export function readRuntimeBackupGames(): Game[] | null {
    try {
        const tmpPath = getRuntimeBackupPath();
        if (!fs.existsSync(tmpPath)) return null;
        const parsed = JSON.parse(fs.readFileSync(tmpPath, "utf8"));
        return Array.isArray(parsed) && parsed.length > 0 ? (parsed as Game[]) : null;
    } catch {
        return null;
    }
}

async function syncBackupToGitHub(serializedJson: string): Promise<void> {
    const token = process.env.GITHUB_BACKUP_TOKEN || process.env.GITHUB_TOKEN;
    if (!token) return;

    const repo = process.env.GITHUB_BACKUP_REPO || DEFAULT_GITHUB_REPO;
    const branch = process.env.GITHUB_BACKUP_BRANCH || DEFAULT_GITHUB_BRANCH;
    const apiUrl = `https://api.github.com/repos/${repo}/contents/${BACKUP_REL_PATH}`;

    const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "avatarplay-backup-sync",
        "Content-Type": "application/json",
    };

    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
    let sha: string | undefined;
    if (getRes.ok) {
        const existing = await getRes.json();
        sha = existing?.sha;
    } else if (getRes.status !== 404) {
        console.warn(`GitHub backup GET failed with status ${getRes.status}`);
        return;
    }

    const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers,
        body: JSON.stringify({
            message: "chore(backup): auto-sync games-backup.json [skip ci]",
            content: Buffer.from(serializedJson, "utf8").toString("base64"),
            branch,
            ...(sha ? { sha } : {}),
        }),
    });

    if (!putRes.ok) {
        console.warn(`GitHub backup PUT failed with status ${putRes.status}`);
    }
}

/**
 * Best-effort backup sync called after Admin Panel game add/update/delete.
 * Never throws so Admin mutations never fail due to read-only deploy filesystems.
 */
export async function syncGamesBackup(games: Game[]): Promise<void> {
    if (!Array.isArray(games) || games.length === 0) return;

    const serialized = JSON.stringify(games, null, 2) + "\n";

    // 1. Update writable /tmp backup (works on Vercel serverless runtime)
    try {
        fs.writeFileSync(getRuntimeBackupPath(), serialized, "utf8");
    } catch {
        // Ignore tmp write failures
    }

    // 2. Update workspace data/games-backup.json directly when running locally (skip read-only Vercel deploy FS)
    if (!process.env.VERCEL) {
        try {
            const localBackupPath = path.resolve(process.cwd(), BACKUP_REL_PATH);
            fs.mkdirSync(path.dirname(localBackupPath), { recursive: true });
            fs.writeFileSync(localBackupPath, serialized, "utf8");
        } catch {
            // Read-only filesystem
        }
    }

    // 3. Optionally commit directly to GitHub repo ([skip ci] avoids extra Vercel builds)
    try {
        await syncBackupToGitHub(serialized);
    } catch (err) {
        console.warn("GitHub backup sync skipped:", err);
    }
}
