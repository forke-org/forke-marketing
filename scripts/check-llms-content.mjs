import { execFileSync } from 'node:child_process'

const base = process.argv[2]
if (!base) throw new Error('Pass the base revision for the public content check.')
const changed = execFileSync('git', ['diff', '--name-only', '-z', base, 'HEAD'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)
const publicFrontend = changed.filter((file) => {
  if (!/\.(tsx|md|mdx)$/.test(file)) return false
  if (/^app\/\(marketing\)\/(docs|blogs|changelog)(\/|$)/.test(file)) return false
  if (/^app\/\(marketing\)\/(docs-demo|doc-designs)(\/|$)/.test(file)) return false
  return /^app\/\(marketing\)\//.test(file)
    || /^app\/(privacy|terms|refund|waitlist)\//.test(file)
    || /^components\/(landing|legal)\//.test(file)
})

if (publicFrontend.length && !changed.some((file) => file === 'app/llms-full.txt/route.ts' || file === 'lib/published-corpus.ts')) {
  console.error('Review llms-full.txt for these public frontend changes:')
  for (const file of publicFrontend) console.error('  ' + file)
  console.error('Update its exported copy in this PR. For a layout-only change, mark the PR with llms-content-unchanged after checking that no public wording changed.')
  if (process.env.LLMS_CONTENT_UNCHANGED !== 'true') process.exitCode = 1
}
