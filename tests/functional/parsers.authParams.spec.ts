import { describe, expect, it } from "vitest"
import { parseParsePantherNodes } from "../../src/node/panther/parse.changeNodes"
import { parseRichEdges } from "../../src/node/panther/parse.changesEdges"
import { InvalidRequestError } from "../../src/node/api/models.errors"

const baseNode = {
  key: "auth-node",
  labels: ["application"],
  nameInternal: "app",
  nameDisplay: "App",
  owner: "user-uuid",
  groups: ["application"]
}

const baseEdge = {
  label: "RELATED",
  fromKey: "node-a",
  toKey: "node-b",
  properties: {},
  owner: "user-uuid",
  groups: ["application"]
}

describe("Panther auth params parsing", () => {

  it("rejects a missing or null node owner", () => {
    const { owner: _owner, ...withoutOwner } = baseNode

    expect(() => parseParsePantherNodes([withoutOwner])).toThrow(InvalidRequestError)
    expect(() => parseParsePantherNodes([{ ...baseNode, owner: null }])).toThrow(InvalidRequestError)
  })

  it("trims the node owner", () => {
    const [node] = parseParsePantherNodes([{ ...baseNode, owner: "  user-uuid  " }])

    expect(node.owner).toBe("user-uuid")
  })

  it("rejects a non-string node owner", () => {
    for (const owner of [42, true, {}, []]) {
      expect(() => parseParsePantherNodes([{ ...baseNode, owner }])).toThrow(InvalidRequestError)
    }
  })

  it("rejects an empty node owner", () => {
    expect(() => parseParsePantherNodes([{ ...baseNode, owner: "   " }])).toThrow(InvalidRequestError)
  })

  it("defaults node groups to an empty array", () => {
    const { groups: _groups, ...withoutGroups } = baseNode
    const [node] = parseParsePantherNodes([withoutGroups])

    expect(node.groups).toEqual([])
  })

  it("accepts node, datasource and edge data-range tags, trims and deduplicates them", () => {
    const [node] = parseParsePantherNodes([{
      ...baseNode,
      groups: ["public", " application ", "public", "areaTreeLevel", "cloudOptimizedGeotiff", "HAS"],
    }])

    expect(node.groups).toEqual(["public", "application", "areaTreeLevel", "cloudOptimizedGeotiff", "HAS"])
  })

  it("rejects unknown node data-range tags", () => {
    expect(() => parseParsePantherNodes([{ ...baseNode, groups: ["public", "unknown-range"] }]))
      .toThrow(InvalidRequestError)
  })

  it("rejects non-array node groups", () => {
    expect(() => parseParsePantherNodes([{ ...baseNode, groups: "public" }])).toThrow(InvalidRequestError)
  })

  it("rejects non-string and empty node group values", () => {
    expect(() => parseParsePantherNodes([{ ...baseNode, groups: [42] }])).toThrow(InvalidRequestError)
    expect(() => parseParsePantherNodes([{ ...baseNode, groups: ["  "] }])).toThrow(InvalidRequestError)
  })

  it("does not expose the removed roles field on nodes", () => {
    const [node] = parseParsePantherNodes([{ ...baseNode, roles: ["admin"] }])

    expect(node).not.toHaveProperty("roles")
  })

  it("parses edge owner and groups like nodes", () => {
    const [edge] = parseRichEdges([{
      ...baseEdge,
      owner: "  user-uuid  ",
      groups: ["public", " application ", "public"]
    }])

    expect(edge.owner).toBe("user-uuid")
    expect(edge.groups).toEqual(["public", "application"])
  })

  it("accepts an edge label as an edge data-range tag", () => {
    const [edge] = parseRichEdges([{ ...baseEdge, groups: ["HAS"] }])

    expect(edge.groups).toEqual(["HAS"])
  })

  it("defaults edge groups to an empty array", () => {
    const { groups: _groups, ...withoutGroups } = baseEdge
    const [edge] = parseRichEdges([withoutGroups])

    expect(edge.groups).toEqual([])
  })

  it("rejects a missing or null edge owner", () => {
    const { owner: _owner, ...withoutOwner } = baseEdge

    expect(() => parseRichEdges([withoutOwner])).toThrow(InvalidRequestError)
    expect(() => parseRichEdges([{ ...baseEdge, owner: null }])).toThrow(InvalidRequestError)
  })

  it("rejects invalid edge owner and groups", () => {
    expect(() => parseRichEdges([{ ...baseEdge, owner: "  " }])).toThrow(InvalidRequestError)
    expect(() => parseRichEdges([{ ...baseEdge, owner: 42 }])).toThrow(InvalidRequestError)
    expect(() => parseRichEdges([{ ...baseEdge, groups: "public" }])).toThrow(InvalidRequestError)
    expect(() => parseRichEdges([{ ...baseEdge, groups: ["unknown-range"] }])).toThrow(InvalidRequestError)
  })
})
