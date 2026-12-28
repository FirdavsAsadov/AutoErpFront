# AutoERP frontend

Vue 3 app for managing car parts and stock, with a 3D car that shows where each product belongs.

## Run it

```bash
npm install
npm run dev
```

Opens on http://localhost:5173. The dev server forwards `/api` to the backend at http://localhost:5227, so the backend needs no CORS setup for local work.

To call an API at another address, copy `.env.example` to `.env.local` and change `VITE_API_URL`. That API must allow the frontend's origin (CORS).

## Structure

| Folder | Contents |
| --- | --- |
| `src/api` | Axios instance and one module per endpoint |
| `src/store` | Pinia stores |
| `src/router` | Routes and the sign-in guard |
| `src/layouts` | App shell, global search, low stock alerts |
| `src/views` | One file per page |
| `src/components` | Shared UI, charts, CRUD page, 3D car |
| `src/config/carParts.js` | Car parts, their 3D positions and name keywords |

## How products map to the car

`src/store/partMap.js` stores entries like `{ productId: 1, part: 'engine', position: { x, y, z } }` in the browser's localStorage. A product without an entry is placed by matching its name against the keywords in `carParts.js`.

To add a part, add it to `carParts.js` and create meshes with the same key in `src/components/car/buildCar.js`.
