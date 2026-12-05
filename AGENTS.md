# Repository instructions

## Public content and llms-full.txt

When a change adds or removes a public page or changes public wording, update the canonical text that feeds `https://www.forke.space/llms-full.txt`. In a repository outside forke-marketing, include the corresponding forke-marketing update in the same release. Keep the published wording and a canonical URL, and leave drafts, private routes, user data, and repeated interface chrome outside the export.

Published blogs and changelog entries are read automatically from the same published records as the site. Canonical docs articles are read automatically from the docs catalog. For any other public page or copy that the export does not derive, update `forke-marketing/app/llms-full.txt/route.ts` as part of the change. Check the rendered feed for the full text and its source URL. For layout-only marketing changes flagged by CI, use the `llms-content-unchanged` PR label after verifying the public wording is unchanged.

## Production search corpus

`https://www.forke.space/helper-rag.txt` is the full public input for Forke search and chat. It shares the published docs, blog, and changelog sources used by the site and reads marketing and legal pages from the public sitemap inventory in `lib/public-marketing-pages.ts`. Add new public product or policy routes to that inventory. Keep essential copy available in the initial HTML. Public data for Mail prices and the live Status source are identified in the corpus.

The ingestion job should treat each successful response as a complete snapshot, use canonical URLs as source IDs, and store the returned ETag for the next request. Keep the previous index on a 304 or an unsuccessful response. On a 200, reindex changed documents and remove unpublished ones so obsolete policies and pricing do not linger.
