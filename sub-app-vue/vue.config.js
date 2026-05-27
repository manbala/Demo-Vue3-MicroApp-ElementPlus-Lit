const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: ['@qverse/lit-components'],
  chainWebpack: (config) => {
    config.module
      .rule('vue')
      .use('vue-loader')
      .tap((options) => {
        options.compilerOptions = options.compilerOptions || {}
        const prev = options.compilerOptions.isCustomElement
        options.compilerOptions.isCustomElement = (tag) =>
          /^lit-[\w-]+$/.test(tag) || (typeof prev === 'function' && prev(tag))
        return options
      })
  },
  publicPath: '/',
  devServer: {
    port: Number(process.env.PORT) || 3001,
    host: '0.0.0.0',
    allowedHosts: 'all',
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
})
