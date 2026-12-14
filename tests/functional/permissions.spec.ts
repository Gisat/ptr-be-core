import { describe, expect, it } from "vitest"
import {
  anyPermissionCovers,
  isPermission,
  parsePermission,
  parsePermissionsArray,
  permissionCovers,
  UsedPermissionOperations,
  UsedPermissionScopes,
} from "../../src/globals/iam/permissions"
import { InvalidRequestError } from "../../src/node/api/models.errors"

describe("Permission grammar", () => {

  it("parses a concrete permission", () => {
    expect(parsePermission("metadata:application:read:any")).toEqual({
      service: "metadata",
      dataRange: "application",
      operation: "read",
      scope: UsedPermissionScopes.Any,
      raw: "metadata:application:read:any",
    })
  })

  it("trims surrounding whitespace", () => {
    expect(parsePermission("  metadata:layer:write:own  ").raw).toBe("metadata:layer:write:own")
  })

  it("accepts wildcards in service, data range and operation", () => {
    expect(parsePermission("*:*:*:any").raw).toBe("*:*:*:any")
    expect(parsePermission("metadata:*:read:any").raw).toBe("metadata:*:read:any")
  })

  it("accepts camelCase data ranges", () => {
    expect(parsePermission("metadata:areaTreeLevel:read:own").dataRange).toBe("areaTreeLevel")
  })

  it("rejects malformed permissions", () => {
    const invalid = [
      undefined,
      null,
      42,
      "",
      "   ",
      "metadata:application:read",
      "metadata:application:read:any:extra",
      "Metadata:application:read:any",
      "metadata:application:execute:any",
      "metadata:application:read:some",
      "metadata::read:any",
      `metadata:${"a".repeat(128)}:read:any`,
    ]

    for (const value of invalid)
      expect(() => parsePermission(value)).toThrow(InvalidRequestError)
  })

  it("detects valid permissions", () => {
    expect(isPermission("metadata:*:read:any")).toBe(true)
    expect(isPermission("not-a-permission")).toBe(false)
  })

  it("parses and deduplicates an array", () => {
    expect(parsePermissionsArray([
      "metadata:public:read:any",
      " metadata:public:read:any ",
      "identity:user:read:own",
    ])).toEqual([
      "metadata:public:read:any",
      "identity:user:read:own",
    ])
  })

  it("rejects non-arrays", () => {
    expect(() => parsePermissionsArray("metadata:public:read:any")).toThrow(InvalidRequestError)
  })
})

describe("Permission matching", () => {

  const granted = (value: string) => parsePermission(value)

  it("matches identical permissions", () => {
    expect(permissionCovers(granted("metadata:layer:read:own"), granted("metadata:layer:read:own"))).toBe(true)
  })

  it("lets service wildcard cover every service", () => {
    expect(permissionCovers(granted("*:layer:read:any"), granted("metadata:layer:read:any"))).toBe(true)
  })

  it("lets data-range wildcard cover every range", () => {
    expect(permissionCovers(granted("metadata:*:read:any"), granted("metadata:layer:read:any"))).toBe(true)
  })

  it("lets operation wildcard and manage cover every operation", () => {
    expect(permissionCovers(granted("metadata:layer:*:any"), granted("metadata:layer:delete:any"))).toBe(true)
    expect(permissionCovers(granted("metadata:layer:manage:any"), granted("metadata:layer:read:any"))).toBe(true)
    expect(permissionCovers(granted("metadata:layer:manage:any"), granted("metadata:layer:write:any"))).toBe(true)
  })

  it("lets any cover own but not the opposite", () => {
    expect(permissionCovers(granted("metadata:layer:read:any"), granted("metadata:layer:read:own"))).toBe(true)
    expect(permissionCovers(granted("metadata:layer:read:own"), granted("metadata:layer:read:any"))).toBe(false)
  })

  it("does not cross services or ranges", () => {
    expect(permissionCovers(granted("identity:layer:read:any"), granted("metadata:layer:read:any"))).toBe(false)
    expect(permissionCovers(granted("metadata:application:read:any"), granted("metadata:layer:read:any"))).toBe(false)
  })

  it("checks a set of grants", () => {
    expect(anyPermissionCovers(
      ["metadata:application:read:any", "metadata:layer:read:own"],
      "metadata:layer:read:own"
    )).toBe(true)

    expect(anyPermissionCovers(
      ["metadata:application:read:any"],
      "metadata:layer:read:any"
    )).toBe(false)
  })

  it("ignores invalid stored grants", () => {
    expect(anyPermissionCovers(["broken", "metadata:*:read:any"], "metadata:layer:read:any")).toBe(true)
  })

  it("exposes the operation enum values", () => {
    expect(Object.values(UsedPermissionOperations)).toEqual(["read", "write", "delete", "manage", "*"])
  })
})
