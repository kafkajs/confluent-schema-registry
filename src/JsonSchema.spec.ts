import { SchemaType } from './@types'
import JsonSchema from './JsonSchema'

describe('JsonSchema.isValid', () => {
  const schema = new JsonSchema({
    type: SchemaType.JSON,
    schema: JSON.stringify({ type: 'object', properties: { id: { type: 'string' } } }),
  })

  it('returns the validation result without an error hook', () => {
    expect(schema.isValid({ id: 42 })).toBe(false)
    expect(schema.isValid({ id: '42' })).toBe(true)
  })

  it('only reports errors to the hook for invalid payloads', () => {
    const errorHook = jest.fn()
    expect(schema.isValid({ id: '42' }, { errorHook })).toBe(true)
    expect(errorHook).not.toHaveBeenCalled()
    expect(schema.isValid({ id: 42 }, { errorHook })).toBe(false)
    expect(errorHook).toHaveBeenCalledTimes(1)
    expect(errorHook.mock.calls[0][0]).toEqual(['/id'])
  })
})
