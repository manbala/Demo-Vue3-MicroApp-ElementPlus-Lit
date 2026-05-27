import {
  Card,
  CardContent,
  CardHeader,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
} from '@mui/material'

export function About() {

  return (
    <Card variant="outlined">

      <CardHeader title="React 子应用 B · 关于" />

      <CardContent sx={{ pt: 0 }}>

        <TableContainer>

          <Table size="small">

            <TableBody>

              <TableRow>

                <TableCell component="th" scope="row" sx={{ width: 140, fontWeight: 600 }}>

                  路由 base

                </TableCell>

                <TableCell>

                  <Chip label="__MICRO_APP_BASE_ROUTE__" size="small" variant="outlined" />

                </TableCell>

              </TableRow>

              <TableRow>

                <TableCell component="th" scope="row" sx={{ fontWeight: 600 }}>

                  嵌入主应用时

                </TableCell>

                <TableCell>

                  <Chip label="/sub-app-2" size="small" color="primary" />

                </TableCell>

              </TableRow>

              <TableRow>

                <TableCell component="th" scope="row" sx={{ fontWeight: 600 }}>

                  技术栈

                </TableCell>

                <TableCell>React 19、Vite、MUI、@qverse/lit-components</TableCell>

              </TableRow>

            </TableBody>

          </Table>

        </TableContainer>

      </CardContent>

    </Card>
  )

}
