import type { DefineComponent } from 'vue'

type LitButtonProps = {

  variant?: 'primary' | 'success' | 'danger' | 'default'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  block?: boolean
  onClick?: (e: MouseEvent) => void
  /** 语义事件，对应组件内 emitHostEvent('lit-click') */
  onLitClick?: (e: CustomEvent<{ payload?: { variant?: string } }>) => void

}

declare module 'vue' {

  export interface GlobalComponents {

    'lit-button': DefineComponent<LitButtonProps>
    'lit-switch-view-component': DefineComponent<Record<string, unknown>>

  }

}
