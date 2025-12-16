# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Environment variables (API keys)

This project expects API keys to be provided via Vite environment variables. Create a `.env` file in the `frontend` directory (not committed) and copy values from `.env.example`.

Example `.env` (do not commit your real keys):

```
VITE_OPENTRIPMAP_KEY=your_opentripmap_key_here
VITE_UNSPLASH_KEY=your_unsplash_key_here
```

If `VITE_OPENTRIPMAP_KEY` is not set, the app will still run but OpenTripMap requests may return limited results.

## Run the app (quick start)

1. Install frontend dependencies:

```powershell
Set-Location -LiteralPath "c:\Users\pradn\OneDrive\Desktop\Explore360\frontend"
npm install
```

2. Start frontend dev server:

```powershell
npm run dev
```

Open the Vite URL shown in the terminal (typically `http://localhost:5173`).
