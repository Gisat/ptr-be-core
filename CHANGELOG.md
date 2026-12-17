## [62.1.0](https://github.com/Gisat/ptr-be-core/compare/v62.0.0...v62.1.0) (2026-12-17)

### Features

* include datasource and edge labels in metadata data ranges ([76bea1f](https://github.com/Gisat/ptr-be-core/commit/76bea1fcfa036ef5909aee26905427cc3d51ad41))

## [62.0.0](https://github.com/Gisat/ptr-be-core/compare/v61.0.0...v62.0.0) (2026-12-17)

### ⚠ BREAKING CHANGES

* add required owner and groups to graph edges

### Features

* add required owner and groups to graph edges ([d74b12d](https://github.com/Gisat/ptr-be-core/commit/d74b12d3051b3db429128dc1f27fffd941bd0834))

## [61.0.0](https://github.com/Gisat/ptr-be-core/compare/v60.0.0...v61.0.0) (2026-12-16)

### ⚠ BREAKING CHANGES

* PantherEntity no longer exposes roles; groups now carries data-range tags used for permission matching. UsedAuthRoles and UsedAuthGroups are removed and replaced by the shared permission grammar, catalog, matching helpers and metadata data-range catalog.

### Features

* replace roles/groups with permission-based IAM ([1142892](https://github.com/Gisat/ptr-be-core/commit/1142892b6979f3513a792b68ad89334e3522f5ce))

## [60.0.0](https://github.com/Gisat/ptr-be-core/compare/v59.0.0...v60.0.0) (2026-12-02)

### ⚠ BREAKING CHANGES

* drop duplicate SessionId header, keep Sid

### Features

* add shared SessionId (x-session-id) header name ([6de1838](https://github.com/Gisat/ptr-be-core/commit/6de183855b804e856f930cb1aeae2ee29a8d4c81))

### Code Refactoring

* drop duplicate SessionId header, keep Sid ([38cc096](https://github.com/Gisat/ptr-be-core/commit/38cc09630e0785a1992a36702b611bd5a634acb0))

## [59.0.0](https://github.com/Gisat/ptr-be-core/compare/v58.9.0...v59.0.0) (2026-11-25)

### ⚠ BREAKING CHANGES

* PantherEntity now requires owner, roles, and groups
fields — all node metadata must include access-control attributes.
* UsedAuthRoles and UsedAuthGroups enums moved from
src/node/iam/enums.iam to src/globals/iam/enums.iam — consumers
importing from the old path will need to update their imports.

- Relocate IAM enums from src/node/iam/ to src/globals/iam/ so they are
  accessible from both browser and Node entrypoints
- Re-export UsedAuthRoles and UsedAuthGroups from index.browser.ts and
  remove the re-export from index.node.ts (already shared via globals)
- Add owner, roles, and groups properties to the PantherEntity interface
- Extend parseBasicNodeFromBody to accept, validate, and parse the new
  auth fields using shared enum utilities

### Features

* move IAM enums to globals and add auth fields to PantherEntity ([c23c805](https://github.com/Gisat/ptr-be-core/commit/c23c805f1b0f458e4e1a23ed384eeeeb91771864))

## [58.9.0](https://github.com/Gisat/ptr-be-core/compare/v58.8.0...v58.9.0) (2026-11-20)

### Features

* add shared IAM role and group enums (UsedAuthRoles, UsedAuthGroups) ([e33396b](https://github.com/Gisat/ptr-be-core/commit/e33396b6355c9d8639362b84e25f67a4a8b1382f))

## [58.8.0](https://github.com/Gisat/ptr-be-core/compare/v58.7.3...v58.8.0) (2026-10-13)

### Features

* add service-scoped redis unique key helper ([dda5043](https://github.com/Gisat/ptr-be-core/commit/dda504300f3ccb19d186980c3694805ceb89fe5c))

## [58.7.3](https://github.com/Gisat/ptr-be-core/compare/v58.7.2...v58.7.3) (2026-10-13)

### Bug Fixes

* parse bbox as number array ([5171fea](https://github.com/Gisat/ptr-be-core/commit/5171fea04e27177a4cd80ceb6f77dc46cbe0243a)), closes [#83](https://github.com/Gisat/ptr-be-core/issues/83)

## [58.7.2](https://github.com/Gisat/ptr-be-core/compare/v58.7.1...v58.7.2) (2026-09-09)

### Bug Fixes

* add neo4j map codec for extras persistence ([1564c5a](https://github.com/Gisat/ptr-be-core/commit/1564c5add62518da6efa9a23176b59a3562e1d7f)), closes [#80](https://github.com/Gisat/ptr-be-core/issues/80)
* store extras as a json string, remove neo4j logic from npm ([8e18ba2](https://github.com/Gisat/ptr-be-core/commit/8e18ba2ffa6257ad4fac7a7b5f83b54464a71cbc)), closes [#81](https://github.com/Gisat/ptr-be-core/issues/81) [#69](https://github.com/Gisat/ptr-be-core/issues/69) [#80](https://github.com/Gisat/ptr-be-core/issues/80) [#80](https://github.com/Gisat/ptr-be-core/issues/80)

## [58.7.1](https://github.com/Gisat/ptr-be-core/compare/v58.7.0...v58.7.1) (2026-09-09)

### Bug Fixes

* expose HTTP status on API error classes ([44240c1](https://github.com/Gisat/ptr-be-core/commit/44240c1f2a5a4782ea7f9599a8c1a808899deb07))

## [58.7.0](https://github.com/Gisat/ptr-be-core/compare/v58.6.0...v58.7.0) (2026-09-07)

### Features

* add obj datasource sub-label ([bd45526](https://github.com/Gisat/ptr-be-core/commit/bd455262a124c7f9899bbf5db743fb5346acbd4c))

## [58.6.0](https://github.com/Gisat/ptr-be-core/compare/v58.5.0...v58.6.0) (2026-09-03)

### Features

* add common node property extras ([cc9000a](https://github.com/Gisat/ptr-be-core/commit/cc9000a01a20f8ab3a0105d79870bd4ca72d3404))
* validate extras runtime values as neo4j map ([6a218d4](https://github.com/Gisat/ptr-be-core/commit/6a218d413bd48f12131f74c4c31a3fc4aed22825))

## [58.5.0](https://github.com/Gisat/ptr-be-core/compare/v58.4.0...v58.5.0) (2026-09-03)

### Features

* add external datasource sub-label ([5491e6f](https://github.com/Gisat/ptr-be-core/commit/5491e6f05c1d4032cf77382239aa07e30877599b))
* rename attributeSet node label to tag ([e7ae637](https://github.com/Gisat/ptr-be-core/commit/e7ae637e23c58b2da5acde985009318d7b45c3cb))

## [58.4.0](https://github.com/Gisat/ptr-be-core/compare/v58.3.0...v58.4.0) (2026-08-27)

### Features

* add attributeSet node type ([b9244ad](https://github.com/Gisat/ptr-be-core/commit/b9244ad9ecb755b9c4015987e1c0174edd06baf3))

## [58.3.0](https://github.com/Gisat/ptr-be-core/compare/v58.2.0...v58.3.0) (2026-08-25)

### Features

* add equalMany filter to SQL builder and CSV format ([4c5d98d](https://github.com/Gisat/ptr-be-core/commit/4c5d98db5531848cd53cc8c835a7a287e937dfd7))
* add optional polygon geometry to filter chain and CSV format ([1771510](https://github.com/Gisat/ptr-be-core/commit/1771510aa39e91efb8dea5bf784da684f69c1b00))

## [58.2.0](https://github.com/Gisat/ptr-be-core/compare/v58.1.0...v58.2.0) (2026-08-22)

### Features

* add Base64url encoding/decoding for URL-safe filter CSV transport ([d618bf7](https://github.com/Gisat/ptr-be-core/commit/d618bf7d344b096dfca956449ad0c8fdde59a39c))
* add chaining support to filter builder with nextAttribute and multi-line CSV ([b0ba682](https://github.com/Gisat/ptr-be-core/commit/b0ba6820e39b3df66ff500f6fc1b12fa32be7fe6))
* add returnLineCSV and parseFilterCSV for CSV transport format ([5b995e7](https://github.com/Gisat/ptr-be-core/commit/5b995e7a689c2a7ae4746400737b27ceb63e663a))
* export PantherFilter, parsePantherFilterCSV and PantherAttributeQuery from browser entry ([93c4643](https://github.com/Gisat/ptr-be-core/commit/93c4643898826250f65121a15f0b060fe8ffa359))

## [58.1.0](https://github.com/Gisat/ptr-be-core/compare/v58.0.3...v58.1.0) (2026-08-14)

### Features

* Added enums for HTTP headers used across services ([7d8cb63](https://github.com/Gisat/ptr-be-core/commit/7d8cb63bc57ed9a6a32eefa18b0767d52a3cc90e))
* implement staging changes for ptr-be-core ([8aaf119](https://github.com/Gisat/ptr-be-core/commit/8aaf119af98e3813c837496f443b6ef01a9e17c9))

### Bug Fixes

* **feedback file:** remove unused dependencies and fixed eslint rules ([d8eb3a7](https://github.com/Gisat/ptr-be-core/commit/d8eb3a7936799e55a7a67777f4acef0851098d2e))
* npm cleaning ([a02263c](https://github.com/Gisat/ptr-be-core/commit/a02263ce60134a0d167743fb93e5934682c1caa8))

## [58.0.3](https://github.com/Gisat/ptr-be-core/compare/v58.0.2...v58.0.3) (2026-07-29)

### Bug Fixes

* Merge pull request [#62](https://github.com/Gisat/ptr-be-core/issues/62) from Gisat/jul26-remove-sqlite ([34f4466](https://github.com/Gisat/ptr-be-core/commit/34f4466e3aea7e8841bbffbbf13f19d18c893873))

## [58.0.2](https://github.com/Gisat/ptr-be-core/compare/v58.0.1...v58.0.2) (2026-07-02)

## [58.0.1](https://github.com/Gisat/ptr-be-core/compare/v58.0.0...v58.0.1) (2026-07-02)

## [58.0.0](https://github.com/Gisat/ptr-be-core/compare/v57.1.2...v58.0.0) (2026-06-02)

### ⚠ BREAKING CHANGES

* resolve moderate npm audit vulnerabilities

### security

* resolve moderate npm audit vulnerabilities ([b3f0d73](https://github.com/Gisat/ptr-be-core/commit/b3f0d736f7bc8a7786c01829232459a0f4e02912))

## [57.1.2](https://github.com/Gisat/ptr-be-core/compare/v57.1.1...v57.1.2) (2026-05-27)

### Bug Fixes

* lazy load sqlite3 native module to prevent GLIBC errors at import time ([47f183e](https://github.com/Gisat/ptr-be-core/commit/47f183e3bb71b230db9c20e8b8ddbe44409f6e80))

## [57.1.1](https://github.com/Gisat/ptr-be-core/compare/v57.1.0...v57.1.1) (2026-05-12)

### Bug Fixes

* types in build ([5352909](https://github.com/Gisat/ptr-be-core/commit/53529090ae8ef394096bdaaefb562d8c16d5e6b1))
* update .gitignore and TypeScript config files to include rootDir and include paths ([2b00f38](https://github.com/Gisat/ptr-be-core/commit/2b00f38338d6b92d01393ac9c2c75f6eb81e043b))

## [57.1.0](https://github.com/Gisat/ptr-be-core/compare/v57.0.0...v57.1.0) (2026-05-06)

### Features

* edit commands ([39cf0ec](https://github.com/Gisat/ptr-be-core/commit/39cf0ec7cc5e639128c2330466b59645e0fc96eb))

# [57.0.0](https://github.com/Gisat/ptr-be-core/compare/v56.0.0...v57.0.0) (2026-04-14)


* refactor!: use semantic-release for automated releases ([b63096c](https://github.com/Gisat/ptr-be-core/commit/b63096c3b42da67647dcdbcb5fc43d5d14fd2cd8))


### Bug Fixes

* update actions/create-github-app-token to v3 ([559c291](https://github.com/Gisat/ptr-be-core/commit/559c291c418b7366b37a55af807fef5c2713aad1))


### Features

* add semantic-release configuration ([c1134fb](https://github.com/Gisat/ptr-be-core/commit/c1134fb038e8f8ad01ac2d7e10ca4f1c2a100b6e))


### BREAKING CHANGES

* Replace manual npm publish and version bump workflows with semantic-release for automated releases. Version 56.0.0 has been released.
