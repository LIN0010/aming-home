// Inline the single Vite entry and its CSS so this edition also opens over file://.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const read = (file) => readFileSync(file, 'utf8')
function asset(pattern) {
  const files = readdirSync('dist/assets').filter((f) => pattern.test(f))
  if (files.length !== 1) throw new Error('Expected one bundle for ' + pattern)
  return read('dist/assets/' + files[0])
}
const js = asset(/^main-.*\.js$/)
const html = read('index.html')
  .replace('if (!import.meta.env)', 'if (false)')
  .replace('<link rel="stylesheet" href="./src/style.css" />', () => '<style>' + asset(/\.css$/) + '</style>')
  .replace("import('/src/main.js')", () => 'Promise.resolve().then(()=>{\n' + js.replaceAll('</script', '<\\/script') + '\n})')
  .replace('</body>', () => '<!--\n' + read('public/licenses.txt') + '\n-->\n</body>')
writeFileSync('dist/aming-home.html', html)
