# Icon Generation

To generate proper icons for all platforms, use the Tauri icon generator:

```bash
npm run tauri icon public/dex-icon.svg
```

This will create all required icon sizes in `src-tauri/icons/`:
- 32x32.png
- 128x128.png
- 128x128@2x.png
- icon.icns (macOS)
- icon.ico (Windows)

The source icon is a purple squircle with a white "D" letter.
