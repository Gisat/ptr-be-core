import { InvalidRequestError } from "../../node/api/models.errors.js"
import { UsedDatasourceLabels, UsedEdgeLabels, UsedNodeLabels } from "../panther/enums.panther.js"

/**
 * Services a permission can target.
 */
export enum UsedPermissionServices {
  Metadata = "metadata",
  Identity = "identity",
  Gisdata = "gisdata",
  Any = "*",
}

/**
 * Operations a permission can grant. `manage` covers `read`, `write` and `delete`.
 */
export enum UsedPermissionOperations {
  Read = "read",
  Write = "write",
  Delete = "delete",
  Manage = "manage",
  Any = "*",
}

/**
 * Ownership scope of a permission. `any` covers `own`.
 */
export enum UsedPermissionScopes {
  Own = "own",
  Any = "any",
}

/** Wildcard accepted in the service, data-range and operation segments. */
export const PERMISSION_WILDCARD = "*"

/** Permission that grants every action on every service. */
export const PERMISSION_SUPERADMIN = "*:*:*:any"

/** Permission required for anonymous reads of public metadata entities. */
export const PERMISSION_METADATA_PUBLIC_READ = "metadata:public:read:any"

/** Every label that can be stored on a metadata node or edge. */
const USED_GRAPH_LABELS: readonly string[] = Object.freeze([
  ...Object.values(UsedNodeLabels),
  ...Object.values(UsedDatasourceLabels),
  ...Object.values(UsedEdgeLabels),
])

/**
 * Data-range tags valid on metadata entities: `public` plus every Panther node,
 * datasource, and edge label.
 */
export const METADATA_DATA_RANGES: readonly string[] = Object.freeze([
  "public",
  ...new Set(USED_GRAPH_LABELS),
])

/** Parsed form of one `<service>:<data_range>:<operation>:<scope>` permission. */
export interface ParsedPermission {
  service: string
  dataRange: string
  operation: string
  scope: UsedPermissionScopes
  raw: string
}

/** Maximum permission length; matches the identity `permissions VARCHAR(128)[]` column. */
const MAX_PERMISSION_LENGTH = 128

const SERVICE_PATTERN = /^([a-z][a-z0-9_-]*|\*)$/

const DATA_RANGE_PATTERN = /^([A-Za-z][A-Za-z0-9_-]*|\*)$/

const OPERATION_VALUES = new Set<string>(Object.values(UsedPermissionOperations))

const SCOPE_VALUES = new Set<string>(Object.values(UsedPermissionScopes))

/**
 * Parse and validate one permission string.
 *
 * @param value Raw permission value.
 * @returns Structured permission with the normalized raw string.
 * @throws {InvalidRequestError} When the value is not a valid permission.
 */
export const parsePermission = (value: unknown): ParsedPermission => {
  if (typeof value !== "string")
    throw new InvalidRequestError("permission must be a string")

  const raw = value.trim()

  if (raw === "")
    throw new InvalidRequestError("permission must not be empty")

  if (raw.length > MAX_PERMISSION_LENGTH)
    throw new InvalidRequestError(`permission must not exceed ${MAX_PERMISSION_LENGTH} characters`)

  const segments = raw.split(":")

  if (segments.length !== 4)
    throw new InvalidRequestError(`permission must have four segments <service>:<data_range>:<operation>:<scope> (${raw})`)

  const [service, dataRange, operation, scope] = segments

  if (!SERVICE_PATTERN.test(service))
    throw new InvalidRequestError(`permission service is invalid (${service})`)

  if (!DATA_RANGE_PATTERN.test(dataRange))
    throw new InvalidRequestError(`permission data range is invalid (${dataRange})`)

  if (!OPERATION_VALUES.has(operation))
    throw new InvalidRequestError(`permission operation is invalid (${operation})`)

  if (!SCOPE_VALUES.has(scope))
    throw new InvalidRequestError(`permission scope is invalid (${scope})`)

  return {
    service,
    dataRange,
    operation,
    scope: scope as UsedPermissionScopes,
    raw,
  }
}

/**
 * Check whether a value is a syntactically valid permission.
 *
 * @param value Raw permission value.
 * @returns True when the permission can be parsed.
 */
export const isPermission = (value: unknown): value is string => {
  try {
    parsePermission(value)

    return true
  } catch {
    return false
  }
}

/**
 * Check whether a granted permission covers a required permission.
 *
 * `*` matches any segment; `manage` covers every operation; `any` covers `own`.
 *
 * @param granted Permission held by the caller.
 * @param required Permission required by the operation.
 * @returns True when the grant satisfies the requirement.
 */
export const permissionCovers = (
  granted: ParsedPermission,
  required: ParsedPermission
): boolean => {
  const serviceCovers = granted.service === PERMISSION_WILDCARD || granted.service === required.service

  const dataRangeCovers = granted.dataRange === PERMISSION_WILDCARD || granted.dataRange === required.dataRange

  const operationCovers = granted.operation === PERMISSION_WILDCARD
    || granted.operation === UsedPermissionOperations.Manage
    || granted.operation === required.operation

  const scopeCovers = granted.scope === UsedPermissionScopes.Any
    || required.scope === UsedPermissionScopes.Own

  return serviceCovers && dataRangeCovers && operationCovers && scopeCovers
}

/**
 * Check whether any permission in a granted set covers the required permission.
 *
 * Invalid entries are ignored, so stored data cannot break authorization checks.
 *
 * @param granted Permissions held by the caller.
 * @param required Permission required by the operation.
 * @returns True when at least one grant satisfies the requirement.
 */
export const anyPermissionCovers = (
  granted: readonly string[],
  required: string | ParsedPermission
): boolean => {
  const requiredPermission = typeof required === "string" ? parsePermission(required) : required

  return granted.some(permission => {
    try {
      return permissionCovers(parsePermission(permission), requiredPermission)
    } catch {
      return false
    }
  })
}

/**
 * Parse, validate and deduplicate a permissions array.
 *
 * @param value Raw permissions value; must be an array of strings.
 * @returns Normalized, duplicate-free permissions.
 * @throws {InvalidRequestError} When the value is not an array or contains invalid permissions.
 */
export const parsePermissionsArray = (value: unknown): string[] => {
  if (!Array.isArray(value))
    throw new InvalidRequestError("permissions must be an array of strings")

  const parsed: string[] = []

  const seen = new Set<string>()

  for (const item of value) {
    const permission = parsePermission(item)

    if (!seen.has(permission.raw)) {
      seen.add(permission.raw)
      parsed.push(permission.raw)
    }
  }

  return parsed
}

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
 * Permissions generated for each Panther node, datasource, and edge label
 * (`metadata:<label>:<operation>:<scope>`).
 */
export const USED_METADATA_LABEL_PERMISSIONS: Readonly<Record<string, readonly string[]>> =
  Object.freeze(Object.fromEntries(
    USED_GRAPH_LABELS.map(label => [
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
