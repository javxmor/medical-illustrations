# medical-illustrations

Sitio web de Lamina (ilustraciones médico-legales). Proyecto React + Vite + TypeScript + Tailwind, la misma pila que usa Lovable.

## Probarlo en una computadora

```
npm install
npm run dev
```

Se abre en http://localhost:8080

## Estructura

- `src/App.tsx`: arma la página con las secciones en orden.
- `src/components/`: una sección por archivo (intro y encabezado, portada, comparador de MRI, acercamiento, lámina 30×40, selector de productos, proceso, privacidad, preguntas, contacto).
- `src/lib/content.ts`: textos de productos, pasos y preguntas frecuentes.
- `src/index.css`: todo el diseño (colores, tipografía Archivo, animaciones, modo oscuro).
- `public/img/`: imágenes de muestra, solo de datos públicos (SPIDER, CC BY 4.0).

## Pendiente antes de publicar

- El formulario de contacto todavía no envía nada (ver `Contact` en `src/components/Sections.tsx`).
- "Lamina" es nombre de trabajo.
