import { UsedNodeLabels } from "../panther/enums.panther.js"
import {
  PERMISSION_METADATA_PUBLIC_READ,
  PERMISSION_SUPERADMIN,
  UsedPermissionOperations,
  UsedPermissionScopes,
} from "./permissions.js"

/** Named permissions used by the Panther services. */
export const USED_PERMISSIONS = {
  MetadataPublicRead: PERMISSION_METADATA_PUBLIC_READ,
  MetadataReadOwn: "metadata:*:read:own",
  MetadataReadAny: "metadata:*:read:any",
  MetadataWriteOwn: "metadata:*:write:own",
  MetadataWriteAny: "metadata:*:write:any",
  MetadataDeleteOwn: "metadata:*:delete:own",
  MetadataDeleteAny: "metadata:*:delete:any",
  MetadataManageAny: "metadata:*:manage:any",
  IdentityUserReadOwn: "identity:user:read:own",
  IdentityUserWriteOwn: "identity:user:write:own",
  IdentityUserReadAny: "identity:user:read:any",
  IdentityUserWriteAny: "identity:user:write:any",
  IdentityUserManageAny: "identity:user:manage:any",
  Superadmin: PERMISSION_SUPERADMIN,
} as const

/** Scopes generated for every label/operation combination. */
const GENERATED_SCOPES = [UsedPermissionScopes.Own, UsedPermissionScopes.Any]

/** Operations generated for every label and scope. */
const GENERATED_OPERATIONS = [
  UsedPermissionOperations.Read,
  UsedPermissionOperations.Write,
  UsedPermissionOperations.Delete,
]

/**
 * Permissions generated for each Panther node label (`metadata:<label>:<operation>:<scope>`).
 */
export const USED_METADATA_LABEL_PERMISSIONS: Readonly<Record<string, readonly string[]>> =
  Object.freeze(Object.fromEntries(
    Object.values(UsedNodeLabels).map(label => [
      label,
      Object.freeze(GENERATED_OPERATIONS.flatMap(operation =>
        GENERATED_SCOPES.map(scope => `metadata:${label}:${operation}:${scope}`)
      )),
    ])
  ))

/** Every permission a service can assign to an account. */
export const USED_PERMISSION_CATALOG: ReadonlySet<string> = new Set([
  USED_PERMISSIONS.MetadataPublicRead,
  ...GENERATED_OPERATIONS.flatMap(operation =>
    GENERATED_SCOPES.map(scope => `metadata:*:${operation}:${scope}`)
  ),
  USED_PERMISSIONS.MetadataManageAny,
  ...Object.values(USED_METADATA_LABEL_PERMISSIONS).flat(),
  USED_PERMISSIONS.IdentityUserReadOwn,
  USED_PERMISSIONS.IdentityUserWriteOwn,
  USED_PERMISSIONS.IdentityUserReadAny,
  USED_PERMISSIONS.IdentityUserWriteAny,
  USED_PERMISSIONS.IdentityUserManageAny,
  USED_PERMISSIONS.Superadmin,
])

/**
 * Check whether a permission belongs to the shared catalog.
 *
 * @param value Permission string.
 * @returns True when the permission is predefined.
 */
export const isCatalogPermission = (value: string): boolean => USED_PERMISSION_CATALOG.has(value)
