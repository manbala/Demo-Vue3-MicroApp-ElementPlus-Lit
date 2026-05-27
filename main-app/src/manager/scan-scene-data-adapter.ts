/*
 * @Description: 扫描场景模型数据适配（参考 QspaceSDK goods-shelf model.data.js）
 */

import { isObj } from '@/utils/data-types'
import {
  convertVisionQuaternion,
  convertVisionQuaternion2,
  convertVisionVector,
} from '@/utils/vision-math'

// —— 资源 CDN ——

const CDN_CONFIG = {

  model_base_url: '//modelcdn2.3dnest.cn/',
  info_base_url: '//infocdn2.3dnest.cn/',
  template_url: '//template2.3dnest.cn/',
  picture_url: '//material.3dnest.cn/e100_sdk/',

}

const DEFAULT_WAYPOINT_PIC = '//material.3dnest.cn/1067/10000041/35e7024cccf74aea_120_120.png'

const SUPPORT_ENTRY_MODES = ['panorama', 'dollhouse', 'floorplan', 'dollhouse.flyto.panorama'] as const

export type ScanSceneEntryMode = (typeof SUPPORT_ENTRY_MODES)[number]

type ResourceUrlsState = {

  modelId: string
  settingName: string
  version: string | null
  settingsUrl: string
  nestUrl: string
  textureUrl: string
  tileUrl: string
  infoBaseUrl: string

}

type CreateResourceUrlsParams = {

  id: string
  setting_type?: string

}

type ConvertResourceVersionParams = {

  version: string

}

export type TileRenderConfig = {

  mode?: 'lod' | 'not-lod'
  set?: string
  zoom_render_2k_trigger?: number
  zoom_render_4k_trigger?: number

}

export type ScanSceneAdapterOptions = {

  /** 模型 ID，与 model_version 同时传入时会生成 nest / texture 等资源 URL */
  model_id?: string
  /** 模型版本号 */
  model_version?: string
  setting_type?: string
  camera_fov?: number
  tile_render_config?: TileRenderConfig

}

export type AdaptedWaypoint = {

  type: number
  enable: boolean
  visible: boolean
  flooridx: number
  location_id: string
  rotation: ReturnType<typeof convertVisionQuaternion>
  orientation: ReturnType<typeof convertVisionQuaternion2>
  viewpoint: ReturnType<typeof convertVisionVector>
  spot: ReturnType<typeof convertVisionVector>
  neighbour: unknown
  neighbour_visible: unknown[]
  pic: string
  scale: number

}

export type AdaptedScanSceneModel = {

  type: 'model'
  alonePanoramaPoints: number
  basic: Record<string, unknown>
  building: {

    blocks: Array<{ flooridx: number; blockidx: number; type: string }>
    floors: Array<{ idx: number }>

  }
  waypoints: AdaptedWaypoint[]
  entry_info: {

    mode: ScanSceneEntryMode | string
    lon_lat: unknown
    floorplan_rotate_angle: unknown

  }
  entry_point?: {

    location_id: string
    rotation: ReturnType<typeof convertVisionQuaternion2>

  }
  zoom?: {

    tile_2k_trigger: number
    tile_4k_trigger: number

  }

}

/** 原始 settings 结构（按需扩展字段） */
export type RawScanSceneSettings = {

  basic?: RawBasic
  building?: RawBuilding
  locations?: {

    points?: RawWaypoint[]

  }
  entry_info?: RawEntryInfo

}

type RawBasic = {

  version?: string
  model?: { modelid?: string }
  lod?: string[]
  not_lod?: string[]
  menu?: { straight_enable?: boolean }

}

type RawBuilding = {

  blocks?: Array<{ flooridx: number; blockidx: number; category?: string }>
  floors?: Array<{ flooridx: number }>

}

type RawWaypoint = {

  type: number
  enable: boolean
  visible?: boolean
  flooridx: number
  locationid: string
  rotation: Parameters<typeof convertVisionQuaternion>[0]
  viewpoint: Parameters<typeof convertVisionVector>[0]
  spot: Parameters<typeof convertVisionVector>[0]
  neighbour?: unknown
  vps?: unknown
  neighbour_visible?: unknown[]

}

type RawEntryInfo = {

  mode?: string
  point?: string
  rotation?: Parameters<typeof convertVisionQuaternion2>[0]
  lon_lat?: unknown
  floorplan_rotate_angle?: unknown

}

const resourceUrls: ResourceUrlsState = {

  modelId: '',
  settingName: '',
  version: null,
  settingsUrl: '',
  nestUrl: '',
  textureUrl: '',
  tileUrl: '',
  infoBaseUrl: CDN_CONFIG.info_base_url,

}

const modelState: AdaptedScanSceneModel = {

  type: 'model',
  alonePanoramaPoints: 0,
  basic: {},
  building: { blocks: [], floors: [] },
  waypoints: [],
  entry_info: {

    mode: 'panorama',
    lon_lat: null,
    floorplan_rotate_angle: null,

  },

}

function createResourceUrls(params: CreateResourceUrlsParams = { id: '' }): void {

  if (!params.id) {

    console.error('create urls failure, reason: unget modelId')

    return

  }

  resourceUrls.modelId = params.id
  resourceUrls.settingName = params.setting_type ?? 'raw_settings'

}

function convertResourceVersion(params: ConvertResourceVersionParams): void {

  const { modelId, settingName } = resourceUrls
  const { model_base_url, info_base_url } = CDN_CONFIG
  const ver = params.version

  resourceUrls.version = ver
  resourceUrls.settingsUrl = `${info_base_url}${modelId}/${ver}/${settingName}.txt`
  resourceUrls.nestUrl = `${model_base_url}${modelId}/${ver}/model.nest`
  resourceUrls.textureUrl = `${model_base_url}${modelId}/${ver}/texture_high/`
  resourceUrls.tileUrl = `${model_base_url}${modelId}/${ver}/`

}

function failValidation(message: string): null {

  console.error(message)

  return null

}

export function adapter(
  data: RawScanSceneSettings,
  options: ScanSceneAdapterOptions = {},
): AdaptedScanSceneModel | null {

  if (options.model_id && options.model_version) {

    createResourceUrls({ id: options.model_id, setting_type: options.setting_type })
    convertResourceVersion({ version: options.model_version })

  }

  const requiredFields: Array<{ field: keyof RawScanSceneSettings; msg: string }> = [

    { field: 'basic', msg: '模型数据缺少 basic 字段' },
    { field: 'building', msg: '模型数据缺少 building 字段' },
    { field: 'locations', msg: '模型数据缺少 locations 字段' },

  ]

  for (const { field, msg } of requiredFields) {

    if (!data[field]) {

      return failValidation(msg)

    }

  }

  if (!data.locations?.points) {

    return failValidation('模型缺少点位数据')

  }

  const { basic, building, locations } = data

  adapterBasic(basic!, options)
  adapterBuildings(building!)
  adapterWaypoints(locations.points!)
  adapterEntryInfo(data)
  adapterEntryPoint(data)
  adapterRenderSet(options)

  return getAdaptedModel()

}

function adapterBasic(basic: RawBasic, options: ScanSceneAdapterOptions): void {

  console.info('> adapter model basic data')

  if (!basic.lod) {

    basic.lod = ['1024-512', '2048-512']

  }

  if (!basic.not_lod) {

    basic.not_lod = ['512', '1024']

  }

  const lodSupport = ['1024-512', '2048-512']
  const cubeSupport = ['512', '1024']

  if (basic.lod.includes('4096-512')) {

    lodSupport.push('4096-512')

  }

  if (basic.lod.includes('2048-1024')) {

    lodSupport.push('2048-1024')

  }

  if (basic.not_lod.includes('2048')) {

    cubeSupport.push('2048')

  }

  let straightPano = false

  if (basic.menu) {

    if (basic.menu.straight_enable !== undefined) {

      straightPano = basic.menu.straight_enable

    }

  } else {

    console.error('invalid basic.menu!')

  }

  modelState.basic = {

    version: basic.version,
    model_id: basic.model?.modelid,
    model_nest_url: resourceUrls.nestUrl,
    model_texture_url: resourceUrls.textureUrl,
    pano_tile_url: resourceUrls.tileUrl,
    pure_3d: true,
    lod_support: lodSupport,
    cube_support: cubeSupport,
    straight_pano: straightPano,
    camera_fov: options.camera_fov ?? 70,

  }

}

function adapterBuildings(_building: RawBuilding): void {

  console.info('> adapter model building data')

  const blocks = (_building.blocks ?? []).map((block) => ({

    flooridx: block.flooridx,
    blockidx: block.blockidx,
    type: block.category || 'building',

  }))

  const floors = (_building.floors ?? []).map((floor) => ({ idx: floor.flooridx }))

  if (!floors.length) {

    floors.push({ idx: 0 })

  }

  modelState.building = { blocks, floors }

}

function adapterWaypoints(_points: RawWaypoint[]): void {

  console.info('> adapter model waypoints data')

  const newPoints: AdaptedWaypoint[] = []

  modelState.alonePanoramaPoints = 0

  for (const point of _points) {

    if (!point.enable) {

      console.warn('模型数据，存在禁用的点位', point.locationid)

    }

    if (point.type === 2) {

      modelState.alonePanoramaPoints++
      console.warn('模型数据，存在独立全景点', point.locationid)

      continue

    }

    if (point.type !== 1) {

      console.error('模型数据，存在未知类型点位', point.locationid)

      continue

    }

    const spot = convertVisionVector(point.spot)

    spot.y += 0.001

    newPoints.push({

      type: point.type,
      enable: point.enable,
      visible: point.visible ?? true,
      flooridx: point.flooridx,
      location_id: point.locationid,
      rotation: convertVisionQuaternion(point.rotation),
      orientation: convertVisionQuaternion2(point.rotation),
      viewpoint: convertVisionVector(point.viewpoint),
      spot,
      neighbour: point.neighbour ?? point.vps,
      neighbour_visible: point.neighbour_visible ?? [],
      pic: DEFAULT_WAYPOINT_PIC,
      scale: 1,

    })

  }

  modelState.waypoints = newPoints

}

function adapterEntryInfo(data: RawScanSceneSettings): void {

  console.info('> adapter model entry info')

  const _entryInfo = data.entry_info ?? {}

  if (_entryInfo.mode && !SUPPORT_ENTRY_MODES.includes(_entryInfo.mode as ScanSceneEntryMode)) {

    console.error('model data adapter entry info failure, reason: invalid entry_info.mode!')

  }

  modelState.entry_info = {

    mode: _entryInfo.mode || 'panorama',
    lon_lat: _entryInfo.lon_lat ?? null,
    floorplan_rotate_angle: _entryInfo.floorplan_rotate_angle ?? null,

  }

}

function adapterEntryPoint(data: RawScanSceneSettings): void {

  const entryInfo = data.entry_info ?? {}
  let originPoint: AdaptedWaypoint | undefined

  if (!entryInfo.point) {

    originPoint = modelState.waypoints.find((p) => p.enable)

    if (originPoint) {

      entryInfo.point = originPoint.location_id

    }

  } else {

    originPoint = modelState.waypoints.find((p) => p.location_id === entryInfo.point)

  }

  if (!originPoint) {

    console.error(`adapter entry point failure, reason: invalid point:${entryInfo.point}`)

    return

  }

  if (!originPoint.enable) {

    console.error('adapter entry point failure, reason: point disabled!')

  }

  modelState.entry_point = {

    location_id: entryInfo.point!,
    rotation: entryInfo.rotation ?? originPoint.orientation,

  }

}

function adapterRenderSet(options: ScanSceneAdapterOptions): void {

  const FAILURE_MSG = 'adapter render config failure'

  const tileConfig = options.tile_render_config

  if (!isObj(tileConfig, 'tile_render_config')) {

    console.error(`${FAILURE_MSG}, reason: invalid tile_render_config`)

    return

  }

  let renderMode: string = tileConfig.mode ?? 'lod'
  let renderSet = tileConfig.set ?? '2048-512'

  if (renderMode !== 'lod' && renderMode !== 'not-lod') {

    console.error(`${FAILURE_MSG}, reason: invalid tile_render_config.mode`)
    renderMode = 'lod'

  }

  const basic = modelState.basic as {

    lod_support?: string[]
    cube_support?: string[]
    render_mode?: string
    render_set?: string

  }

  if (renderMode === 'lod') {

    if (!basic.lod_support?.includes(renderSet)) {

      console.error(`${FAILURE_MSG}, reason: invalid tile_render_config.set`)
      renderSet = '2048-512'

    }

  } else if (renderMode === 'not-lod') {

    if (!basic.cube_support?.includes(renderSet)) {

      console.error(`${FAILURE_MSG}, reason: invalid tile_render_config.set`)
      renderMode = 'lod'
      renderSet = '2048-512'

    } else {

      renderMode = '6cube'

    }

  }

  basic.render_mode = renderMode
  basic.render_set = renderSet

  modelState.zoom = {

    tile_2k_trigger: tileConfig.zoom_render_2k_trigger ?? 1,
    tile_4k_trigger: tileConfig.zoom_render_4k_trigger ?? 2,

  }

}

function getAdaptedModel(): AdaptedScanSceneModel {

  return JSON.parse(JSON.stringify(modelState)) as AdaptedScanSceneModel

}

