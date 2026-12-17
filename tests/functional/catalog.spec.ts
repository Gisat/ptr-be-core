import { describe, expect, it } from "vitest"
import {
  isCatalogPermission,
  USED_METADATA_LABEL_PERMISSIONS,
  USED_PERMISSION_CATALOG,
  USED_PERMISSIONS,
} from "../../src/globals/iam/permissions"
import { UsedDatasourceLabels, UsedEdgeLabels, UsedNodeLabels } from "../../src/globals/panther/enums.panther"

describe("Permission catalog", () => {

  it("contains the public and superadmin permissions", () => {
    expect(USED_PERMISSION_CATALOG.has(USED_PERMISSIONS.MetadataPublicRead)).toBe(true)
    expect(USED_PERMISSION_CATALOG.has(USED_PERMISSIONS.Superadmin)).toBe(true)
    expect(USED_PERMISSIONS.Superadmin).toBe("*:*:*:any")
  })

  it("contains the all-range metadata permissions", () => {
    for (const permission of [
      USED_PERMISSIONS.MetadataReadOwn,
      USED_PERMISSIONS.MetadataReadAny,
      USED_PERMISSIONS.MetadataWriteOwn,
      USED_PERMISSIONS.MetadataWriteAny,
      USED_PERMISSIONS.MetadataDeleteOwn,
      USED_PERMISSIONS.MetadataDeleteAny,
      USED_PERMISSIONS.MetadataManageAny,
    ]) {
      expect(USED_PERMISSION_CATALOG.has(permission)).toBe(true)
    }
  })

  it("generates read/write/delete in both scopes for every node, datasource and edge label", () => {
    const labels = [
      ...Object.values(UsedNodeLabels),
      ...Object.values(UsedDatasourceLabels),
      ...Object.values(UsedEdgeLabels),
    ]

    for (const label of labels) {
      const permissions = USED_METADATA_LABEL_PERMISSIONS[label]

      expect(permissions).toHaveLength(6)

      for (const operation of ["read", "write", "delete"]) {
        for (const scope of ["own", "any"]) {
          const permission = `metadata:${label}:${operation}:${scope}`
          expect(permissions).toContain(permission)
          expect(USED_PERMISSION_CATALOG.has(permission)).toBe(true)
        }
      }
    }
  })

  it("contains the identity permissions", () => {
    for (const permission of [
      USED_PERMISSIONS.IdentityUserReadOwn,
      USED_PERMISSIONS.IdentityUserWriteOwn,
      USED_PERMISSIONS.IdentityUserReadAny,
      USED_PERMISSIONS.IdentityUserWriteAny,
      USED_PERMISSIONS.IdentityUserManageAny,
    ]) {
      expect(USED_PERMISSION_CATALOG.has(permission)).toBe(true)
    }
  })

  it("does not contain duplicates", () => {
    const entries = [...USED_PERMISSION_CATALOG]
    expect(new Set(entries).size).toBe(entries.length)
  })

  it("checks membership", () => {
    expect(isCatalogPermission("metadata:layer:read:any")).toBe(true)
    expect(isCatalogPermission("metadata:unknown:read:any")).toBe(false)
  })
})
