import { InvalidRequestError } from "../api/models.errors"
import { METADATA_DATA_RANGES } from "../../globals/iam/permissions"

/**
 * Parse the required entity owner.
 * Provided values must be non-empty strings, trimmed before storage.
 *
 * @param owner - Raw request body owner value.
 * @returns Normalized owner.
 * @throws {InvalidRequestError} If owner is missing, null, not a string, or empty.
 */
export const parseOwner = (owner: unknown): string => {
  if (owner === undefined || owner === null)
    throw new InvalidRequestError("owner is required")

  if (typeof owner !== "string")
    throw new InvalidRequestError("owner must be a string")

  const trimmed = owner.trim()

  if (trimmed === "")
    throw new InvalidRequestError("owner must not be empty")

  return trimmed
}

/**
 * Parse the entity data-range tags used for permission matching.
 * Absent values resolve to an empty array. Every provided tag must belong to
 * the shared metadata data-range catalog; whitespace is trimmed and duplicates
 * are removed.
 *
 * @param groups - Raw request body groups value; expected to be an array of strings.
 * @returns Normalized, duplicate-free data-range tags.
 * @throws {InvalidRequestError} If groups is not an array or contains unknown tags.
 */
export const parseGroups = (groups: unknown): string[] => {
  if (groups === undefined || groups === null)
    return []

  if (!Array.isArray(groups))
    throw new InvalidRequestError("groups must be an array of strings")

  const allowed = new Set(METADATA_DATA_RANGES)

  const parsed: string[] = []

  for (const value of groups) {
    if (typeof value !== "string")
      throw new InvalidRequestError("groups must be an array of strings")

    const trimmed = value.trim()

    if (trimmed === "")
      throw new InvalidRequestError("groups must not contain empty values")

    if (!allowed.has(trimmed))
      throw new InvalidRequestError(`groups value ${trimmed} is not supported. Value must be one of: ${METADATA_DATA_RANGES.join(", ")}`)

    if (!parsed.includes(trimmed))
      parsed.push(trimmed)
  }

  return parsed
}
