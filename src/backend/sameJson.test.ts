import { expect, it } from 'vitest'
import { sameJson } from './sameJson'
it('compares JSONB objects by content but preserves array order and differences', () => {
 expect(sameJson({b:[1,{z:2,a:3}],a:1},{a:1,b:[1,{a:3,z:2}]})).toBe(true)
 expect(sameJson({a:[1,2]},{a:[2,1]})).toBe(false)
 expect(sameJson({a:1},{a:2})).toBe(false)
})
