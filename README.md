# medical-illustrations

Sitio web de Lamina (ilustraciones médico-legales). Proyecto React + Vite + TypeScript + Tailwind, la misma pila que usa Lovable.

## Probarlo en una computadora

```
npm install
npm run dev
```

Se abre en http://localhost:8080

## Estructura

- `src/components/Story.tsx`: la portada y el recorrido al bajar (resonancia, color, nivel lesionado, 3D, disco abierto, pierna).
- `src/components/Board.tsx`, `Plates.tsx`, `Sections.tsx`: lámina 40×30, carrusel de láminas con visor, y el resto de las secciones.
- `src/lib/content.ts`: textos y lista de láminas. Para agregar una, se pone la imagen en `public/plates/` (más una copia `-s` de 1200 px) y una entrada en `plates`.
- `src/index.css`: diseño completo. Los colores salen de la clave de las láminas.
- `public/film/`: 105 cuadros del video de muestra, que avanzan con el scroll, y el video completo.

Todas las imágenes son de datos públicos (SPIDER y NCI Imaging Data Commons, CC BY 4.0; anatomía 3D de Z-Anatomy, CC BY-SA 4.0).

## Pendiente antes de publicar

- El formulario de contacto todavía no envía nada (ver `Contact` en `src/components/Sections.tsx`).
- "Lamina" es nombre de trabajo.
