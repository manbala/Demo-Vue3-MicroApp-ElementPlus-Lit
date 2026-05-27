import { LitElement, css, html } from 'lit'
import { property } from 'lit/decorators.js'
import { safeCustomElement } from '../../utils/define-lit-element.js'

const enum LitViewMode {
  Panorama = 'panorama',
  Dollhouse = 'dollhouse',
  Floorplan = 'floorplan',
}

/** 避免 HTML 上 buttons-enabled="false" 仍被当成 true */
const booleanAttr = {
  fromAttribute(value: string | null): boolean {

    if (value === null) return false
    if (value === 'false' || value === '0') return false

    return true

  },
  toAttribute(value: boolean): string | null {

    return value ? '' : null

  },
}

/**
 * 视图切换：panorama / dollhouse / floorplan
 * qspace 须由宿主通过 :qspace 传入（勿用 window.qspace）
 * 默认全部禁用；宿主通过 buttons-enabled / active-view / switching 控制状态与样式
 */
@safeCustomElement('lit-switch-view-component')
export class LitSwitchViewComponent extends LitElement {

  @property({ attribute: false })
  qspace: any = null

  @property({
    type: Boolean,
    attribute: 'buttons-enabled',
    reflect: true,
    converter: booleanAttr,
  })
  buttonsEnabled = false

  @property({ type: String, attribute: 'active-view' })
  activeView: LitViewMode | '' = ''

  @property({ type: Boolean })
  switching = false

  static styles = css`
    :host {
      display: block;
      font-family: var(--el-font-family);
      font-size: var(--el-font-size-base);
      line-height: var(--el-font-line-height-primary);
    }

    .views {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      align-items: center;
      padding: 10px;
      background: rgba(255, 0, 255, 0.3);
    }
  `

  private _isButtonDisabled(): boolean {

    return !this.buttonsEnabled || this.switching

  }

  private _variant(view: LitViewMode): 'primary' | 'default' {

    return this.activeView === view ? 'primary' : 'default'

  }

  private _completeSwitch(view: LitViewMode, originalEvent?: Event) {

    this.dispatchEvent(new CustomEvent('lit-switch-view-complete', {
      bubbles: true,
      composed: true,
      detail: {
        view,
        originalEvent,
      },
    }))

  }

  private _onViewClick = (view: LitViewMode) => (e: Event) => {

    this.dispatchEvent(new CustomEvent('lit-switch-view-click', {
      bubbles: true,
      composed: true,
      detail: {
        view,
        originalEvent: e,
      },
    }))

    if (!this.qspace) {

      return;

    }

    if (this.activeView === view) {

      return

    }

    if (view === LitViewMode.Panorama) {

      const locationId = this.qspace.model?.waypoints?.[0]?.location_id

      this.qspace.view.turnToPanorama({
        location_id: locationId,
        complete: () => {

          this._completeSwitch(LitViewMode.Panorama, e)

        },
      })

      return

    }

    if (view === LitViewMode.Dollhouse) {

      this.qspace.view.turnToDollhouse({
        complete: () => {

          this._completeSwitch(LitViewMode.Dollhouse, e)

        },
      })

      return

    }

    if (view === LitViewMode.Floorplan) {

      this.qspace.view.turnToFloorplan({
        complete: () => {

          this._completeSwitch(LitViewMode.Floorplan, e)

        },
      })

    }

  }

  render() {

    const disabled = this._isButtonDisabled()

    return html`
      <div class="views" part="views">
        <lit-button
          variant=${this._variant(LitViewMode.Panorama)}
          .disabled=${disabled}
          @click=${this._onViewClick(LitViewMode.Panorama)}
        >
          ${LitViewMode.Panorama}
        </lit-button>
        <lit-button
          variant=${this._variant(LitViewMode.Dollhouse)}
          .disabled=${disabled}
          @click=${this._onViewClick(LitViewMode.Dollhouse)}
        >
          ${LitViewMode.Dollhouse}
        </lit-button>
        <lit-button
          variant=${this._variant(LitViewMode.Floorplan)}
          .disabled=${disabled}
          @click=${this._onViewClick(LitViewMode.Floorplan)}
        >
          ${LitViewMode.Floorplan}
        </lit-button>
      </div>
    `

  }

}

declare global {

  interface HTMLElementTagNameMap {

    'lit-switch-view-component': LitSwitchViewComponent

  }

}
