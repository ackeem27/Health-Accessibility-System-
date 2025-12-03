# Troubleshooting: Module Import Error

If you see the error: `The requested module '/src/services/api.ts' does not provide an export named 'Facility'`

This is a Vite caching issue. To fix:

## Option 1: Clear Vite Cache (Recommended)

```bash
# Stop the dev server (Ctrl+C)
cd frontend

# Remove Vite cache
Remove-Item -Recurse -Force node_modules/.vite

# Restart dev server
npm run dev
```

## Option 2: Hard Refresh Browser

1. Stop dev server (Ctrl+C)
2. Start dev server again: `npm run dev`
3. In browser, press `Ctrl+Shift+R` (hard refresh)

## Option 3: Restart Everything

```bash
# Stop both servers
# Then restart backend
cd backend
npm run dev

# In new terminal, restart frontend
cd frontend
npm run dev
```

The api.ts file has been reformatted to ensure proper exports.
