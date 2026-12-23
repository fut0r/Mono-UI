import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { transformSync } from 'esbuild'
import { transform } from 'lightningcss'
let count = 0
for (const root of ['packages/core', 'apps', 'templates', 'tools', 'tests']) {
  for (const file of readdirSync(root, { recursive: true })) {
    if (!/\.(?:m?js|css|json)$/.test(file)) continue
    const path = join(root, file),
      code = readFileSync(path, 'utf8')
    if (/^(?:<<<<<<< |=======|>>>>>>> )/m.test(code)) throw Error('Merge marker in ' + path)
    if (file.endsWith('.json')) JSON.parse(code)
    else {
      const result = file.endsWith('.css')
        ? transform({ filename: path, code: Buffer.from(code) })
        : transformSync(code, { sourcefile: path, loader: 'js' })
      if (result.warnings.length) throw Error(path + ': ' + JSON.stringify(result.warnings))
    }
    count++
  }
}
console.log('Checked ' + count + ' source files.')
