import { Box, Card, CardContent, CardHeader, Stack, Typography } from '@mui/material'
import { useCallback, useEffect, useRef } from 'react'
import { useSnackbar } from '../hooks/useSnackbar'

export function Home() {

  const { showSuccess, showInfo, SnackbarNotice } = useSnackbar()
  const buttonsRef = useRef<HTMLDivElement>(null)
  const switchRef = useRef<HTMLElement>(null)

  const onLitClick = useCallback((e: Event) => {

    const detail = (e as CustomEvent<{ payload?: { variant?: string } }>).detail

    showInfo(`lit-click · variant=${detail?.payload?.variant ?? '-'}`)

  }, [showInfo])

  const onViewSwitch = useCallback((e: Event) => {

    const detail = (e as CustomEvent<{ view?: string }>).detail

    showSuccess(`切换视图 · ${detail?.view ?? '-'}`)

  }, [showSuccess])

  useEffect(() => {

    const root = buttonsRef.current

    if (!root) return

    root.addEventListener('lit-click', onLitClick)

    return () => {

      root.removeEventListener('lit-click', onLitClick)

    }

  }, [onLitClick])

  useEffect(() => {

    const el = switchRef.current

    if (!el) return

    el.addEventListener('lit-switch-view-click', onViewSwitch)

    return () => {

      el.removeEventListener('lit-switch-view-click', onViewSwitch)

    }

  }, [onViewSwitch])

  return (
    <Card variant="outlined">

      <CardHeader title="React 子应用 B · 首页" />

      <CardContent>

        <Box sx={{ pt: 0.5, pb: 2.5 }}>

          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>

            基础组件

          </Typography>

          <Stack
            ref={buttonsRef}
            direction="row"
            flexWrap="wrap"
            gap={1.5}
            alignItems="center"
            sx={{ mb: 2.5 }}
          >

            <lit-button variant="success">子应用 B</lit-button>
            <lit-button variant="default">Lit Web Component</lit-button>

          </Stack>

          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>

            通用组件

          </Typography>

          <lit-switch-view-component
            ref={switchRef}
            buttons-enabled
            active-view="panorama"
          />

        </Box>

      </CardContent>

      <SnackbarNotice />

    </Card>
  )

}
