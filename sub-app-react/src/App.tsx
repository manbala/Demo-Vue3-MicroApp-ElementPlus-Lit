import SendIcon from '@mui/icons-material/Send'
import {
  Alert,
  Box,
  Button,
  Chip,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import { useCallback, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import type { MicroAppMainData } from './global'
import { useMicroAppCleanup } from './hooks/useMicroAppCleanup'
import { About } from './pages/About'
import { Home } from './pages/Home'

const APP_LABEL = 'sub-app-react'

export function App() {

  const navigate = useNavigate()
  const location = useLocation()
  const [mainData, setMainData] = useState<MicroAppMainData | null>(null)
  const isMicro = !!window.__MICRO_APP_ENVIRONMENT__
  const navValue = location.pathname.startsWith('/about') ? '/about' : '/'

  const onMainData = useCallback((data: MicroAppMainData) => {

    setMainData(data)

    if (data.path && typeof data.path === 'string') {

      navigate(data.path)

    }

  }, [navigate])

  useMicroAppCleanup(APP_LABEL, onMainData)

  function sendToMain() {

    window.microApp?.dispatch({

      from: APP_LABEL,
      message: 'React 子应用 B 已收到主应用数据',
      time: new Date().toLocaleString(),

    })

  }

  return (
    <Box sx={{ p: 1 }}>

      <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center" sx={{ mb: 1 }}>

        <Chip label="React 子应用 B" color="primary" size="small" />
        <Chip label="Vite / React / MUI" size="small" variant="outlined" />
        <Chip
          label={isMicro ? 'micro-app 沙箱' : '独立运行'}
          size="small"
          color={isMicro ? 'primary' : 'default'}
          variant={isMicro ? 'filled' : 'outlined'}
        />

      </Stack>

      <Tabs value={navValue} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>

        <Tab label="首页" value="/" component={Link} to="/" />
        <Tab label="关于" value="/about" component={Link} to="/about" />

      </Tabs>

      {mainData ? (
        <Alert
          severity="info"
          sx={{ mb: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              variant="outlined"
              startIcon={<SendIcon />}
              onClick={sendToMain}
            >
              向主应用发送数据
            </Button>
          }
        >
          <Typography variant="subtitle2" gutterBottom>
            主应用下发数据
          </Typography>
          <Box
            component="pre"
            sx={{
              m: 0,
              p: 1,
              fontSize: '0.8rem',
              overflow: 'auto',
              bgcolor: 'background.paper',
              borderRadius: 1,
            }}
          >
            {JSON.stringify(mainData, null, 2)}
          </Box>
        </Alert>
      ) : null}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

    </Box>
  )

}
