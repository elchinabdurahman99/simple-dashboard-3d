## Simple Dashboard 3D

**Simple Dashboard 3D** is a small React 18 + TypeScript dashboard with two pages:

- **Designers**: manage designers and their working hours.
- **Editor (3D)**: place and edit simple 3D objects on a plane, assigned to designers.

The app uses **Vite**, **React Router**, **Zustand**, **@react-three/fiber** + **drei**, and **React Hook Form + Zod**. All data is managed via a mock async API that persists to `localStorage`, making it easy to later replace with a real backend.

### Tech stack

- **React 18 + TypeScript**
- **Vite**
- **React Router v6**
- **Zustand** for app state
- **@react-three/fiber** + **@react-three/drei** + **three** for 3D scene
- **React Hook Form + Zod** for forms & validation
- **Vitest + Testing Library** for tests

### Getting started

1. **Install dependencies**

```bash
cd simple-dashboard-3d
npm install
```

2. **Run the dev server**

```bash
npm run dev
```

Then open the printed URL (by default `http://localhost:5173`) in your browser.

3. **Run tests**

```bash
npm test
```

### App structure

- `src/types.ts` – core TypeScript models (`Designer`, `DesignObject`, `ObjectSize`, `Vec3`).
- `src/api/mockApi.ts` – in-memory + `localStorage`-backed async mock API with small artificial delay.
- `src/store/useDesignerStore.ts` – Zustand store orchestrating designers, objects, selection, and loading/error state.
- `src/pages/DesignersPage.tsx` – designers list, derived attached object counts, and “Add new” form.
- `src/pages/EditorPage.tsx` – 3D editor shell, active designer selection, and layout.
- `src/components/Editor3DCanvas.tsx` – 3D canvas, object creation via double-click, hover/selection, and plane dragging.
- `src/components/ObjectDetailsPanel.tsx` – side panel for editing selected object’s designer, size, and color.
- `src/components/Layout.tsx` – shared app layout and navigation.
- `src/styles.css` – basic modern dashboard styling.

### Key interactions

- **Designers page**
  - Fetches designers and objects via the store (mock API under the hood).
  - Shows designer name, working hours, and derived attached objects count.
  - “Add new” button toggles a form, validated with Zod (min name length, required working hours).

- **Editor (3D) page**
  - Select an **active designer** at the top.
  - **Double-click** on the 3D grid to open an object creation form (name, color, size) at the clicked position.
  - Objects:
    - **Hover** → highlight.
    - **Click** → select with distinct color + label.
    - **Drag** → move along the plane; final position is persisted via the mock API.
  - Right-hand panel allows editing the selected object’s **designer**, **size**, and **color**.

### Replacing the mock API

The mock API lives in `src/api/mockApi.ts` and is the only place that touches persistence. To plug in a real backend:

- Swap out the functions `getDesigners`, `createDesigner`, `updateDesigner`, `getObjects`, `createObject`, `updateObject`, and `deleteObject` with real HTTP calls.
- Preserve their signatures so the Zustand store (`useDesignerStore`) can keep working unchanged.

### Accessibility notes

- All form controls have associated labels.
- Buttons and navigation links are keyboard-focusable, with custom focus outlines.
- Status and error messages use appropriate `role="alert"` where relevant.

