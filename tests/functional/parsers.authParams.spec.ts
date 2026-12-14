import { describe, expect, it } from "vitest"
import { parseParsePantherNodes } from "../../src/node/panther/parse.changeNodes"
import { InvalidRequestError } from "../../src/node/api/models.errors"

const baseNode = {
  key: "auth-node",
  labels: ["application"],
  nameInternal: "app",
  nameDisplay: "App",
}

describe("Panther auth params parsing", () => {

  it("defaults owner to null and groups to an empty array", () => {
    const [node] = parseParsePantherNodes([baseNode])

    expect(node.owner).toBeNull()
    expect(node.groups).toEqual([])
  })

  it("trims the owner", () => {
    const [node] = parseParsePantherNodes([{ ...baseNode, owner: "  user-uuid  " }])

    expect(node.owner).toBe("user-uuid")
  })

  it("rejects a non-string owner", () => {
    for (const owner of [42, true, {}, []]) {
      expect(() => parseParsePantherNodes([{ ...baseNode, owner }])).toThrow(InvalidRequestError)
    }
  })

  it("rejects an empty owner", () => {
    expect(() => parseParsePantherNodes([{ ...baseNode, owner: "   " }])).toThrow(InvalidRequestError)
  })

  it("accepts data-range tags, trims and deduplicates them", () => {
    const [node] = parseParsePantherNodes([{
      ...baseNode,
      groups: ["public", " application ", "public", "areaTreeLevel"],
    }])

    expect(node.groups).toEqual(["public", "application", "areaTreeLevel"])
  })

  it("rejects unknown data-range tags", () => {
    expect(() => parseParsePantherNodes([{ ...baseNode, groups: ["public", "unknown-range"] }]))
      .toThrow(InvalidRequestError)
  })

  it("rejects non-array groups", () => {
    expect(() => parseParsePantherNodes([{ ...baseNode, groups: "public" }])).toThrow(InvalidRequestError)
  })

  it("rejects non-string and empty group values", () => {
    expect(() => parseParsePantherNodes([{ ...baseNode, groups: [42] }])).toThrow(InvalidRequestError)
    expect(() => parseParsePantherNodes([{ ...baseNode, groups: ["  "] }])).toThrow(InvalidRequestError)
  })

  it("does not expose the removed roles field", () => {
    const [node] = parseParsePantherNodes([{ ...baseNode, roles: ["admin"] }])

    expect(node).not.toHaveProperty("roles")
  })
})
