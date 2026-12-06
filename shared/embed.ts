export function readEmbedSearch(search: Record<string, unknown>): { embed?: 1, parentOrigin?: string, authReturn?: 1 } {
  return { embed: search.embed === "1" || search.embed === 1 ? 1 : undefined, parentOrigin: typeof search.parentOrigin === "string" ? search.parentOrigin : undefined, authReturn: search.authReturn === "1" || search.authReturn === 1 ? 1 : undefined }
}
