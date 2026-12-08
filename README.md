# envcheck

Compare a `.env` file with `.env.example` and report missing, empty or undocumented variables. Values are never printed.

```bash
npx --yes github:AhmedFarid01/envcheck
```

Options: `--env <file>`, `--example <file>`, `--strict`, `--json`, `--help`.
Exit codes: `0` ok, `1` problems found, `2` usage or file error.

Documentation: https://envcheck-docs.thally.app

Requires Node.js 18+. Run the tests with `npm test`.

## License

MIT
