import type { AlertColor } from '@mui/material'
import { Alert, Snackbar } from '@mui/material'
import { useCallback, useState } from 'react'

export function useSnackbar() {

  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [severity, setSeverity] = useState<AlertColor>('info')

  const show = useCallback((text: string, sev: AlertColor = 'info') => {

    setMessage(text)
    setSeverity(sev)
    setOpen(true)

  }, [])

  const showSuccess = useCallback((text: string) => show(text, 'success'), [show])

  const showInfo = useCallback((text: string) => show(text, 'info'), [show])

  const close = useCallback(() => setOpen(false), [])

  function SnackbarNotice() {

    return (
      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={close}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={severity} onClose={close} variant="filled" sx={{ width: '100%' }}>

          {message}

        </Alert>
      </Snackbar>
    )

  }

  return { show, showSuccess, showInfo, SnackbarNotice }

}
