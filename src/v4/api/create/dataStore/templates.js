export function buildDataStoreFiles(tableName = "items.json") {
    const safeTable = String(tableName || "items.json").replace(/["\\]/g, "");

    return {
        "resolveFile.js": `import path from "node:path";

/** Resolves the JSON file path from app input config. */
export default function resolveFile(input) {
  return path.join(input.dataRoot, "${safeTable}");
}
`,
        "readAll.js": `import { readFile } from "node:fs/promises";

/** Reads all rows, returning an empty array if the file does not exist yet. */
export default async function readAll(dataFilePath) {
  try {
    return JSON.parse(await readFile(dataFilePath, "utf8"));
  } catch (err) {
    if (err?.code === "ENOENT") return [];
    throw err;
  }
}
`,
        "writeAll.js": `import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

/** Ensures the parent directory exists and writes all rows as formatted JSON. */
export default async function writeAll(dataFilePath, rows) {
  await mkdir(path.dirname(dataFilePath), { recursive: true });
  await writeFile(dataFilePath, JSON.stringify(rows, null, 2) + "\\n");
}
`,
        "append.js": `import readAll from "./readAll.js";
import writeAll from "./writeAll.js";

/** Assigns an id if missing, appends the row, persists, and returns it. */
export default async function append(dataFilePath, row) {
  const rows = await readAll(dataFilePath);
  if (row.id == null) row.id = Date.now();
  rows.push(row);
  await writeAll(dataFilePath, rows);
  return row;
}
`,
        "appendWithTimeStamp.js": `import readAll from "./readAll.js";
import writeAll from "./writeAll.js";

/** Assigns id + createdAt if missing, appends the row, persists, and returns it. */
export default async function append(dataFilePath, row) {
  const rows = await readAll(dataFilePath);
  if (row.id == null) row.id = Date.now();
  if (row.createdAt == null) row.createdAt = new Date().toISOString();
  rows.push(row);
  await writeAll(dataFilePath, rows);
  return row;
}
`,
        "appendWithTSToken.js": `import readAll from "./readAll.js";
import writeAll from "./writeAll.js";

/** Assigns id + createdAt + auto-increment tokenNumber if missing, appends, persists, and returns it. */
export default async function append(dataFilePath, row) {
  const rows = await readAll(dataFilePath);
  if (row.id == null) row.id = Date.now();
  if (row.createdAt == null) row.createdAt = new Date().toISOString();
  if (row.tokenNumber == null) {
    const maxToken = rows.reduce((max, r) => {
      const n = Number(r?.tokenNumber);
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);
    row.tokenNumber = maxToken + 1;
  }
  rows.push(row);
  await writeAll(dataFilePath, rows);
  return row;
}
`
    };
}
