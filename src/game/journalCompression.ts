// LZ1 wire format. Index each phrase by (prefix code, UTF-16 code unit)
// instead of allocating a string for every lookup. Keep the existing decoder.
export function compressJournal(input: string): string {
  const singles = new Uint32Array(65536)
  const fresh = new Map<number, number>()
  // Open addressing avoids boxed 40-bit Map keys on large journals.
  let keys = new Float64Array(4096)
  let codes = new Uint32Array(keys.length)
  function slot(key: number) {
    const mask = keys.length - 1
    let index = (Math.imul(key, 0x9e3779b1) ^ Math.imul(key / 65536, 0x85ebca6b)) & mask
    while (keys[index] && keys[index] !== key) index = (index + 1) & mask
    return index
  }
  function expand() {
    const previous = keys, values = codes
    keys = new Float64Array(previous.length * 2)
    codes = new Uint32Array(keys.length)
    for (let i = 0; i < previous.length; i++) {
      const key = previous[i]
      if (!key) continue
      const at = slot(key)
      keys[at] = key
      codes[at] = values[i]
    }
  }
  let next = 3, bits = 2, remaining = 2
  let word = 0, used = 0
  const chunks: string[] = []
  const units = new Uint16Array(8192)
  let length = 0
  function put(value: number, width: number) {
    for (let i = 0; i < width; i++) {
      word = word * 2 + (value & 1)
      value >>>= 1
      if (++used === 15) {
        units[length++] = word + 32
        used = word = 0
        if (length === units.length) {
          chunks.push(String.fromCharCode(...units))
          length = 0
        }
      }
    }
  }
  function grow() {
    if (--remaining === 0) {
      remaining = 2 ** bits
      bits++
    }
  }
  function output(code: number) {
    const literal = fresh.get(code)
    if (literal === undefined) put(code, bits)
    else {
      put(literal < 256 ? 0 : 1, bits)
      put(literal, literal < 256 ? 8 : 16)
      fresh.delete(code)
      grow()
    }
    grow()
  }
  let prefix = 0
  for (let i = 0; i < input.length; i++) {
    const unit = input.charCodeAt(i)
    if (!singles[unit]) {
      fresh.set(next, unit)
      singles[unit] = next++
    }
    if (prefix) {
      const key = prefix * 65536 + unit
      if (next >= keys.length * 0.65) expand()
      const at = slot(key)
      const found = codes[at]
      if (found) {
        prefix = found
        continue
      }
      output(prefix)
      keys[at] = key
      codes[at] = next++
    }
    prefix = singles[unit]
  }
  if (prefix) output(prefix)
  put(2, bits)
  put(0, 15 - used)
  chunks.push(String.fromCharCode(...units.subarray(0, length)), ' ')
  return chunks.join('')
}
