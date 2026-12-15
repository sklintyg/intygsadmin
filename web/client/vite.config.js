import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig, loadEnv, transformWithEsbuild } from 'vite'

// The components keep their JSX in .js files. @vitejs/plugin-react only adds React Fast Refresh to
// .jsx/.tsx files or to code whose JSX is already compiled, so without this every edit to a .js
// component is a full page reload that drops the Redux state and anything typed into a form.
// Compiling the JSX first, in dev only, lets plugin-react add Fast Refresh as it does for .jsx.
const jsxInJsFastRefresh = () => ({
  name: 'intygsadmin:jsx-in-js-fast-refresh',
  apply: 'serve',
  enforce: 'pre',
  async transform(code, id) {
    const [filepath] = id.split('?')
    if (!/\/src\/.*\.js$/.test(filepath) || filepath.includes('/node_modules/')) return null
    return transformWithEsbuild(code, filepath, { loader: 'jsx', jsx: 'automatic', jsxDev: true })
  },
})

export default ({ mode }) => {
  const env = loadEnv(mode ?? 'development', process.cwd())

  const hmr = !(env.VITE_HMR === 'false')
  const host = env.VITE_HOST ?? 'localhost'
  const apiTarget = env.VITE_API_TARGET ?? 'http://localhost:8070'

  const proxy = ['/api', '/fake', '/fake-api', '/public-api', '/logout', '/login', '/error.jsp'].reduce(
    (result, route) => ({
      ...result,
      [route]: {
        secure: false,
        target: apiTarget,
        cookieDomainRewrite: { '*': '' },
        changeOrigin: true,
        autoRewrite: true,
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.log('Proxy error on', req.url, ':', err.message)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log('Proxying request:', req.method, req.url, '->', apiTarget + req.url)
          })
        },
      },
    }),
    {}
  )

  return defineConfig({
    plugins: [
      jsxInJsFastRefresh(),
      react({
        include: /\.(jsx|js|tsx|ts)$/,
        jsxRuntime: 'automatic',
      }),
    ],
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
          silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'legacy-js-api', 'if-function'],
          quietDeps: true,
        },
      },
    },
    server: {
      host,
      // 3000 is also webcert-frontend's vite port: set VITE_PORT to run both at once
      port: Number(env.VITE_PORT ?? 3000),
      proxy,
      strictPort: true,
      hmr: hmr
        ? {
            host: env.VITE_WS_HOST ?? host,
            protocol: env.VITE_WS_PROTOCOL ?? 'ws',
          }
        : false,
    },
    build: {
      outDir: 'build',
      sourcemap: true,
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
            redux: ['redux', 'react-redux', '@reduxjs/toolkit'],
          },
        },
      },
    },
    esbuild: {
      loader: 'jsx',
      include: /src\/.*\.[jt]sx?$/,
      exclude: [],
    },
    optimizeDeps: {
      esbuildOptions: {
        loader: {
          '.js': 'jsx',
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  })
}
