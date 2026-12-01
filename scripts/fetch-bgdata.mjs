// 누끼(배경 지우기) 모델 파일을 public/bgdata 로 가져와요. 용량이 커서(약 62MB) 깃에는 올리지 않아요.
// 사용: node scripts/fetch-bgdata.mjs
import { execSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const ver = JSON.parse(readFileSync('node_modules/@imgly/background-removal/package.json', 'utf8')).version
const tmp = mkdtempSync(join(tmpdir(), 'bgdata-'))
execSync(`npm pack @imgly/background-removal-data@${ver}`, { cwd: tmp, stdio: 'inherit' })
execSync('tar xzf *.tgz', { cwd: tmp, shell: '/bin/sh' })
const src = join(tmp, 'package/dist')
const all = JSON.parse(readFileSync(join(src, 'resources.json'), 'utf8'))
const keep = ['/models/small', '/onnxruntime-web/ort-wasm-simd.wasm', '/onnxruntime-web/ort-wasm.wasm']
const out = Object.fromEntries(keep.map((k) => [k, all[k]]))
mkdirSync('public/bgdata', { recursive: true })
// 배포 서버가 확장자로 파일 종류를 정해서, 조각 파일에 .bin 을 붙여요 (라이브러리는 hash 를 주소로만 씀)
for (const k of keep)
  for (const c of all[k].chunks) {
    copyFileSync(join(src, c.hash), join('public/bgdata', c.hash + '.bin'))
    c.hash += '.bin'
  }
writeFileSync('public/bgdata/resources.json', JSON.stringify(out))
console.log('public/bgdata 준비 완료')
