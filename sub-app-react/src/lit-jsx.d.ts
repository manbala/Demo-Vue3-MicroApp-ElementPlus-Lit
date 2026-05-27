import type { DetailedHTMLProps, HTMLAttributes } from 'react'

declare module 'react' {

  namespace JSX {

    interface IntrinsicElements {

      'lit-button': DetailedHTMLProps<
        HTMLAttributes<HTMLElement> & {

          variant?: 'primary' | 'success' | 'danger' | 'default'
          disabled?: boolean
          block?: boolean

        },
        HTMLElement
      >

      'lit-switch-view-component': DetailedHTMLProps<
        HTMLAttributes<HTMLElement> & {

          qspace?: unknown
          'buttons-enabled'?: boolean | ''
          'active-view'?: 'panorama' | 'dollhouse' | 'floorplan' | ''
          switching?: boolean

        },
        HTMLElement
      >

    }

  }

}
