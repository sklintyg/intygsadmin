# Intygsadmin client

The React app of Intygsadmin, built and served with Vite. How to run it locally against the
backend, log in and work with hot reload is in [`CLAUDE.md`](../../CLAUDE.md) § Running it
locally. In short, from the repository root:

```bash
pnpm install
./gradlew :intygsadmin-web:appRun -Pstubs   # backend on 8070
pnpm start                                  # http://localhost:3000, then /welcome.html to log in
```

| Command (repository root) | What |
|---|---|
| `pnpm start` | the Vite dev server on port 3000 (`VITE_PORT` to change), with React Fast Refresh |
| `pnpm test` / `pnpm test:ci` | Vitest, watching / once |
| `pnpm build` | the production bundle in `build/` |

## Kodformatering (Prettier)

### Config

See package.json `prettier` section.

Options: https://prettier.io/docs/en/options.html

### IDE Installation

Requires plugin installation in VS Code and IntelliJ.

VS Code extension: Prettier - Code formatter

IntelliJ: Prettier https://plugins.jetbrains.com/plugin/10456-prettier

IDE Integration Guide: https://prettier.io/docs/en/editors.html

Jetbrains integration
info: https://intellij-support.jetbrains.com/hc/en-us/community/posts/360000167624-How-can-I-change-the-prettier-settings-

### Användning

Alla filer som formateras under nivån där package.json ligger formateras med denna fil när man
aktiverar formateringskommandot i respektive IDE. Det finns både keybindings och auto-format on save
options.

## Learn More

### Vite Resources

- [Vite Documentation](https://vitejs.dev/)
- [Vite Configuration Reference](https://vitejs.dev/config/)
- [Vite Features](https://vitejs.dev/guide/features.html)
- [Migrating from CRA](https://vitejs.dev/guide/migration.html)

### React Resources

- [React Documentation](https://react.dev/)
- [React 19 Release Notes](https://react.dev/blog/2024/12/05/react-19)

### Testing Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)

### Performance

**Development Performance Improvements:**

- Dev server cold start: 90% faster (2-5s vs 30-60s)
- Hot Module Replacement: 95% faster (50-100ms vs 1-5s)
- Build time: 50% faster than CRA

### Troubleshooting

**Dev server won't start:**

- Check that port is available
- Verify `.env.development` configuration
- Check `VITE_API_TARGET` is correct

**Build fails:**

- Clear `node_modules` and reinstall: `rm -rf node_modules && pnpm install`
- Clear Vite cache: `rm -rf node_modules/.vite`
- Check for syntax errors in source files

**HMR not working:**

- Verify `VITE_HMR=true` in `.env.development`
- Check browser console for WebSocket errors
- A `page reload` instead of `hmr update` in the Vite log is expected for a file that is not a
  component (actions, reducers, API modules, constants); see `jsxInJsFastRefresh` in `vite.config.js`
- Try restarting the dev server

**Tests failing:**

- Ensure Vitest is properly configured in `vitest.config.js`
- Check that `setupTests.js` is loaded correctly
- Verify all `jest` references have been replaced with `vi`
