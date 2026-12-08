import "server-only";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { initialCatalogueRecords } from "@/data/catalogue";
import type {
  AuditEvent,
  CatalogueRecord,
  LegalReportRecord,
  RestrictedDocumentRecord,
} from "@/types/catalogue";

export interface PlatformStoreState {
  catalogue: CatalogueRecord[];
  auditEvents: AuditEvent[];
  legalReports: LegalReportRecord[];
  restrictedDocs: RestrictedDocumentRecord[];
  revokedSessions: Record<string, string>;
}

const DEFAULT_RESTRICTED_DOCS: readonly RestrictedDocumentRecord[] = [
  {
    id: "DOC-REF-CR0001",
    contentId: "CR-0001",
    docType: "LEGAL_MEMO",
    referenceCode: "MEMO-2026-CR0001",
    summary:
      "Placeholder metadata entry: awaiting independent legal counsel classification and commercial license documentation.",
    verifiedBy: "Compliance Queue",
    createdAt: "2026-12-08T10:00:00.000Z",
  },
  {
    id: "DOC-REF-CR0004",
    contentId: "CR-0004",
    docType: "PROVIDER_LETTER",
    referenceCode: "PROV-2026-CR0004",
    summary:
      "Placeholder metadata entry: no hosting-provider written acceptance received yet.",
    verifiedBy: "Compliance Queue",
    createdAt: "2026-12-08T10:15:00.000Z",
  },
];

let writeQueue: Promise<unknown> = Promise.resolve();
let memoryFallbackState: PlatformStoreState | null = null;

function resolvePrivateDataDir(): string {
  const configured = (process.env.PRIVATE_DATA_DIR ?? "").trim();
  if (configured.length > 0) {
    return path.resolve(/*turbopackIgnore: true*/ configured);
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "private-data");
}

function resolveWritableDir(): string | null {
  const primary = resolvePrivateDataDir();
  const candidates = [
    primary,
    path.join(os.tmpdir(), "crimson-romance-private-data"),
  ];

  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      const probe = path.join(dir, `.probe-${process.pid}`);
      fs.writeFileSync(probe, "ok", "utf8");
      fs.unlinkSync(probe);
      return dir;
    } catch {
      // Try fallback temp dir if project root is read-only
    }
  }
  return null;
}

function getDefaultState(): PlatformStoreState {
  return {
    catalogue: initialCatalogueRecords.map((item) => ({
      ...item,
      approvedTerritories: [...item.approvedTerritories],
    })),
    auditEvents: [],
    legalReports: [],
    restrictedDocs: DEFAULT_RESTRICTED_DOCS.map((doc) => ({ ...doc })),
    revokedSessions: {},
  };
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
      return fallback;
    }
    const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tempPath = `${filePath}.${randomUUID()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tempPath, filePath);
}

function loadStateSync(): PlatformStoreState {
  const dir = resolveWritableDir();
  if (!dir) {
    if (!memoryFallbackState) {
      memoryFallbackState = getDefaultState();
    }
    return memoryFallbackState;
  }

  const defaults = getDefaultState();
  const cataloguePath = path.join(dir, "catalogue.json");
  const auditPath = path.join(dir, "audit-log.json");
  const reportsPath = path.join(dir, "legal-reports.json");
  const docsPath = path.join(dir, "restricted-docs.json");
  const revokedPath = path.join(dir, "revoked-sessions.json");

  if (!fs.existsSync(cataloguePath)) {
    writeJsonAtomic(cataloguePath, defaults.catalogue);
  }
  if (!fs.existsSync(docsPath)) {
    writeJsonAtomic(docsPath, defaults.restrictedDocs);
  }

  return {
    catalogue: readJsonFile<CatalogueRecord[]>(cataloguePath, defaults.catalogue),
    auditEvents: readJsonFile<AuditEvent[]>(auditPath, defaults.auditEvents),
    legalReports: readJsonFile<LegalReportRecord[]>(
      reportsPath,
      defaults.legalReports,
    ),
    restrictedDocs: readJsonFile<RestrictedDocumentRecord[]>(
      docsPath,
      defaults.restrictedDocs,
    ),
    revokedSessions: readJsonFile<Record<string, string>>(
      revokedPath,
      defaults.revokedSessions,
    ),
  };
}

function persistStateSync(state: PlatformStoreState): void {
  const dir = resolveWritableDir();
  if (!dir) {
    memoryFallbackState = state;
    return;
  }
  writeJsonAtomic(path.join(dir, "catalogue.json"), state.catalogue);
  writeJsonAtomic(path.join(dir, "audit-log.json"), state.auditEvents);
  writeJsonAtomic(path.join(dir, "legal-reports.json"), state.legalReports);
  writeJsonAtomic(path.join(dir, "restricted-docs.json"), state.restrictedDocs);
  writeJsonAtomic(
    path.join(dir, "revoked-sessions.json"),
    state.revokedSessions,
  );
}

/**
 * Serialized store read-modify-write helper preventing concurrent file races.
 */
export function runStoreTransaction<T>(
  mutator: (state: PlatformStoreState) => T | Promise<T>,
): Promise<T> {
  const task = writeQueue.then(async () => {
    const state = loadStateSync();
    const result = await mutator(state);
    persistStateSync(state);
    return result;
  });
  writeQueue = task.catch(() => undefined);
  return task;
}

export function readStoreSnapshot(): PlatformStoreState {
  return loadStateSync();
}

export function resetStoreForTests(): void {
  memoryFallbackState = null;
  const dir = resolvePrivateDataDir();
  for (const file of [
    "catalogue.json",
    "audit-log.json",
    "legal-reports.json",
    "restricted-docs.json",
    "revoked-sessions.json",
  ]) {
    const full = path.join(/*turbopackIgnore: true*/ dir, file);
    if (fs.existsSync(/*turbopackIgnore: true*/ full)) {
      fs.unlinkSync(/*turbopackIgnore: true*/ full);
    }
  }
}
