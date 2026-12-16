import { UsedDatasourceLabels, UsedEdgeLabels, UsedNodeLabels } from "../../src/globals/panther/enums.panther"
import { GraphEdge } from "../../src/globals/panther/models.edges"
import { FullPantherEntity } from "../../src/globals/panther/models.nodes"
import { parseParsePantherNodes } from "../../src/node/panther/parse.changeNodes"
import { parseRichEdges } from "../../src/node/panther/parse.changesEdges"
import { filterNodeByLabel, findEdgeByLabel, findNodeByLabel } from "../../src/globals/panther/utils.panther"
import { InvalidRequestError } from "../../src/node/api/models.errors"

import GraphImport from "../fixtures/graph.import.nodes.edges.json"

describe("Parse graph structures (nodes and edges)", () => {

  let nodes: FullPantherEntity[] = []

  let edges: GraphEdge[] = []

  beforeAll(() => {
    nodes = parseParsePantherNodes(GraphImport.nodes)
    edges = parseRichEdges(GraphImport.edges)
  })

  it("Check parsed nodes by labels", () => {

    // Check number of parsed nodes and edges
    expect(nodes.length).toBe(10)
    expect(edges.length).toBe(8)

    // Check specific nodes count by label
    expect(filterNodeByLabel(nodes, UsedNodeLabels.Application).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedNodeLabels.Attribute).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedNodeLabels.Tag).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedNodeLabels.Place).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedNodeLabels.Period).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedNodeLabels.Datasource).length).toBe(4)
    expect(filterNodeByLabel(nodes, UsedNodeLabels.Layer).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedDatasourceLabels.COG).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedDatasourceLabels.Attribute).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedDatasourceLabels.Timeseries).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedDatasourceLabels.External).length).toBe(1)
    expect(filterNodeByLabel(nodes, UsedDatasourceLabels.Obj).length).toBe(1)
  })

  it("Check parsed tag node", () => {
    const tag = findNodeByLabel(nodes, UsedNodeLabels.Tag)

    expect(tag?.nameInternal).toBeDefined()
    expect(tag?.nameDisplay).toBeDefined()
    expect(tag?.description).toBeDefined()
    expect(tag?.labels).toContain(UsedNodeLabels.Tag)
  })

  it("Check parsed basic panther entity", () => {
    const pantherEntity = findNodeByLabel(nodes, UsedNodeLabels.Application)

    expect(pantherEntity?.nameInternal).toBeDefined()
    expect(pantherEntity?.nameDisplay).toBeDefined()
    expect(pantherEntity?.lastUpdatedAt).toBeDefined()
    expect(pantherEntity?.labels).toBeDefined()
  })

  it("Check parsed extras common property", () => {
    const pantherEntity = findNodeByLabel(nodes, UsedNodeLabels.Application)

    expect(pantherEntity?.extras).toBe(JSON.stringify({
      source: "gisat",
      tags: ["demo", "test"],
      meta: { owner: "team-x" }
    }))

    const periodWithoutExtras = findNodeByLabel(nodes, UsedNodeLabels.Period)
    expect(periodWithoutExtras?.extras).toBeNull()
  })

  it("Accepts extras provided as a JSON string", () => {
    const nodeWithStringExtras = {
      key: "string-extras",
      labels: ["application"],
      nameInternal: "test",
      nameDisplay: "test",
      owner: "user-uuid",
      groups: ["application"],
      extras: JSON.stringify({ source: "gisat" })
    }

    const parsed = parseParsePantherNodes([nodeWithStringExtras])

    expect(parsed[0].extras).toBe(nodeWithStringExtras.extras)
  })

  it("Rejects extras that are neither objects nor strings", () => {
    const nodeWithNumberExtras = {
      key: "bad-extras-1",
      labels: ["application"],
      nameInternal: "test",
      nameDisplay: "test",
      owner: "user-uuid",
      groups: ["application"],
      extras: 42
    }

    const parseNodeWithNumberExtras = () => parseParsePantherNodes([nodeWithNumberExtras])

    expect(parseNodeWithNumberExtras).toThrow(InvalidRequestError)
    expect(parseNodeWithNumberExtras).toThrow("extras must be an object or a JSON string")
  })

  it("Accepts object extras with all supported value types", () => {
    const nodeWithFullExtras = {
      key: "good-extras",
      labels: ["application"],
      nameInternal: "test",
      nameDisplay: "test",
      owner: "user-uuid",
      groups: ["application"],
      extras: {
        string: "value",
        number: 42,
        boolean: true,
        nullValue: null,
        array: ["a", 1, false, null, { deep: true }],
        nested: { deep: { deeper: "ok" } }
      }
    }

    const parsed = parseParsePantherNodes([nodeWithFullExtras])

    expect(parsed[0].extras).toBe(JSON.stringify(nodeWithFullExtras.extras))
  })

  it("Check parsed COG datasource", () => {
    const datasourceCog = findNodeByLabel(nodes, UsedDatasourceLabels.COG)

    expect(datasourceCog?.url).toBeDefined()
    expect(datasourceCog?.bands).toBeDefined()
    expect(datasourceCog?.bandNames).toBeDefined()
    expect(datasourceCog?.bandPeriods).toBeDefined()
  })

  it("Check parsed external datasource", () => {
    const datasourceExternal = findNodeByLabel(nodes, UsedDatasourceLabels.External)

    expect(datasourceExternal?.url).toBeDefined()
    expect(datasourceExternal?.labels).toContain(UsedDatasourceLabels.External)
  })

  it("Check parsed obj datasource", () => {
    const datasourceObj = findNodeByLabel(nodes, UsedDatasourceLabels.Obj)

    expect(datasourceObj?.url).toBeDefined()
    expect(datasourceObj?.labels).toContain(UsedDatasourceLabels.Obj)
  })

  it("Check parsed timeseries datasources", () => {
    const datasourceTimeseriesVector = findNodeByLabel(nodes, UsedDatasourceLabels.Timeseries)

    expect(datasourceTimeseriesVector?.documentId).toBeDefined()
    expect(datasourceTimeseriesVector?.timestampFrom).toBeDefined()
    expect(datasourceTimeseriesVector?.timestampTo).toBeDefined()
    expect(datasourceTimeseriesVector?.intervalIso).toBeDefined()
    expect(datasourceTimeseriesVector?.step).toBeDefined()

    const timeseriesEdge = findEdgeByLabel(edges, UsedEdgeLabels.InPostgisLocation)
    expect(timeseriesEdge?.properties?.column).toBeDefined()
  })

  it("Check parsed place geometry and bbox", () => {
    const place = findNodeByLabel(nodes, UsedNodeLabels.Place)

    expect(place?.bbox).toEqual([11, 22, 33, 44])
    expect(place?.geometry).toBe("{geometry: \"here will be\"}")
  })

  it("Parses bbox provided as a number array", () => {
    const nodeWithArrayBbox = {
      key: "place-array-bbox",
      labels: ["place"],
      nameInternal: "test",
      nameDisplay: "test",
      owner: "user-uuid",
      groups: ["place"],
      bbox: [38.5576397, 35.8561306, 38.5753348, 35.8925169],
      geometry: "{}"
    }

    const parsed = parseParsePantherNodes([nodeWithArrayBbox])

    expect(parsed[0].bbox).toEqual([38.5576397, 35.8561306, 38.5753348, 35.8925169])
  })

  it("Rejects bbox that is not an array of 4 numbers", () => {
    const nodeWithCsvBbox = {
      key: "place-csv-bbox",
      labels: ["place"],
      nameInternal: "test",
      nameDisplay: "test",
      owner: "user-uuid",
      groups: ["place"],
      bbox: "11,22,33,44"
    }

    const nodeWithShortBbox = {
      key: "place-short-bbox",
      labels: ["place"],
      nameInternal: "test",
      nameDisplay: "test",
      owner: "user-uuid",
      groups: ["place"],
      bbox: [11, 22, 33]
    }

    const parseNodeWithCsvBbox = () => parseParsePantherNodes([nodeWithCsvBbox])
    const parseNodeWithShortBbox = () => parseParsePantherNodes([nodeWithShortBbox])

    expect(parseNodeWithCsvBbox).toThrow(InvalidRequestError)
    expect(parseNodeWithCsvBbox).toThrow("bbox must be an array of 4 numbers")
    expect(parseNodeWithShortBbox).toThrow(InvalidRequestError)
    expect(parseNodeWithShortBbox).toThrow("bbox must be an array of 4 numbers")
  })

  it("Defaults bbox to an empty array when not provided", () => {
    const placeWithoutBbox = {
      key: "place-no-bbox",
      labels: ["place"],
      nameInternal: "test",
      nameDisplay: "test",
      owner: "user-uuid",
      groups: ["place"],
      geometry: "{}"
    }

    const parsed = parseParsePantherNodes([placeWithoutBbox])

    expect(parsed[0].bbox).toEqual([])
  })

})