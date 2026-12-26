import fs from 'fs'
for (const file of ['reference/artefakt.glb', 'reference/artefakt-low-poly.glb']) {
  const buf = fs.readFileSync(file)
  const jsonLen = buf.readUInt32LE(12)
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'))
  const positions = (json.meshes || []).flatMap(m => m.primitives.map(p => json.accessors[p.attributes.POSITION]))
  console.log(file, 'meshes', json.meshes?.length, 'positions', positions.map(p => ({ count: p.count, min: p.min, max: p.max })))
}
