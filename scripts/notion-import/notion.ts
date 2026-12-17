// Minimal read-only Notion API client: query a data source, read a page's blocks (with children).
// Only GET/POST-query calls; nothing here can change Notion.

export type RichText = {
  plain_text: string
  href: string | null
  annotations?: { bold?: boolean; italic?: boolean; strikethrough?: boolean; code?: boolean }
}
export type Page = { id: string; url: string; properties: Record<string, any>; in_trash?: boolean; archived?: boolean }
export type Block = { id: string; type: string; has_children: boolean; children?: Block[]; [key: string]: any }

const API = 'https://api.notion.com/v1'
const VERSION = '2025-09-03'

export function createClient(token: string, fetchImpl: typeof fetch = fetch) {
  let requests = 0

  async function call(method: 'GET' | 'POST', path: string, body?: unknown): Promise<any> {
    for (let attempt = 0; attempt < 6; attempt++) {
      requests++
      const res = await fetchImpl(`${API}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Notion-Version': VERSION,
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      })
      if (res.status === 429 || res.status >= 500) {
        const wait = Number(res.headers.get('retry-after') ?? 1) * 1000 * (attempt + 1)
        await new Promise((r) => setTimeout(r, wait))
        continue
      }
      const json = await res.json()
      if (!res.ok) {
        const hint =
          res.status === 401
            ? ' (the token in .env.import is wrong or revoked)'
            : res.status === 404
              ? ' (not found: is the integration connected to "QUE Newsletter HQ"? See README)'
              : ''
        throw new Error(`Notion ${method} ${path} failed: ${res.status} ${json.message ?? ''}${hint}`)
      }
      // Stay under Notion's ~3 requests/second.
      await new Promise((r) => setTimeout(r, 340))
      return json
    }
    throw new Error(`Notion ${method} ${path} kept failing after retries`)
  }

  async function queryAll(dataSourceId: string): Promise<Page[]> {
    const pages: Page[] = []
    let cursor: string | undefined
    do {
      const res = await call('POST', `/data_sources/${dataSourceId}/query`, { page_size: 100, start_cursor: cursor })
      pages.push(...res.results)
      cursor = res.has_more ? res.next_cursor : undefined
    } while (cursor)
    return pages.filter((p) => !p.in_trash && !p.archived)
  }

  async function blocks(blockId: string): Promise<Block[]> {
    const out: Block[] = []
    let cursor: string | undefined
    do {
      const q = new URLSearchParams({ page_size: '100' })
      if (cursor) q.set('start_cursor', cursor)
      const res = await call('GET', `/blocks/${blockId}/children?${q}`)
      out.push(...res.results)
      cursor = res.has_more ? res.next_cursor : undefined
    } while (cursor)
    for (const b of out) {
      // Child pages/databases are separate documents; don't descend into them.
      if (b.has_children && b.type !== 'child_page' && b.type !== 'child_database') b.children = await blocks(b.id)
    }
    return out
  }

  /** A database's data sources (Notion API 2025-09-03: rows live in data sources, not databases). */
  async function dataSourcesOf(databaseId: string): Promise<{ id: string; name: string }[]> {
    const db = await call('GET', `/databases/${databaseId}`)
    return db.data_sources ?? []
  }

  return { queryAll, blocks, dataSourcesOf, requestCount: () => requests }
}
