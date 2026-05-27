import './public-path'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'

const theme = createTheme({

  palette: {

    mode: 'light',
    primary: {

      main: '#1976d2',

    },

  },

})

async function bootstrap() {

  await import('@qverse/lit-components')

  const basename = window.__MICRO_APP_BASE_ROUTE__ || '/'
  const rootEl = document.getElementById('root')

  if (!rootEl) {

    throw new Error('#root 未找到')

  }

  createRoot(rootEl).render(
    <StrictMode>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter basename={basename}>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </StrictMode>,
  )

}

bootstrap()
