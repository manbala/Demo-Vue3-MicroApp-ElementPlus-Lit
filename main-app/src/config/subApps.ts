/** 子应用地址：dev 时由 vite define 注入（含 getPort 自动切换后的端口） */
export const SUB_APP_1_URL =
  typeof __SUB_APP_1_URL__ !== 'undefined'
    ? __SUB_APP_1_URL__
    : import.meta.env.VITE_SUB_APP_1_URL || 'http://localhost:3001/'

export const SUB_APP_2_URL =
  typeof __SUB_APP_2_URL__ !== 'undefined'
    ? __SUB_APP_2_URL__
    : import.meta.env.VITE_SUB_APP_2_URL || 'http://localhost:3002/'
