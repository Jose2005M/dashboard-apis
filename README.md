# Dashboard API — Pokémon & Rick and Morty

Proyecto final de integración de dos APIs públicas en una misma interfaz web.

---

## 📁 Estructura del proyecto

```
dashboard/
├── index.html        ← Estructura HTML de la interfaz
├── css/
│   └── styles.css    ← Estilos y diseño visual
├── js/
│   └── main.js       ← Lógica, llamadas a APIs y eventos
└── README.md
```

---

## 🌐 APIs utilizadas

| API | URL | Clave requerida |
|-----|-----|-----------------|
| PokéAPI | https://pokeapi.co | ❌ No |
| Rick and Morty API | https://rickandmortyapi.com | ❌ No |

---

## ✅ Funcionalidades

- **Panel Pokémon**: muestra los 151 Pokémon originales con imagen, número, tipos y estadísticas.
- **Panel Rick & Morty**: muestra hasta 200 personajes con imagen, nombre, estado y detalles.
- **Búsqueda en tiempo real** en ambos paneles (con debounce de 250ms).
- **Filtro por tipo** (Pokémon) y **filtro por estado** vivo/muerto/desconocido (Rick & Morty).
- **Modal de detalle** al hacer clic en cualquier tarjeta.
- **Barras de estadísticas animadas** en el modal de Pokémon.
- **Estados de carga** con spinner mientras se obtienen los datos.
- **Manejo de errores** con mensaje visual si alguna API falla.
- **Diseño responsivo**: dos columnas en escritorio, una columna en móvil.

---

## 🛠 Tecnologías

| Tecnología | Uso |
|------------|-----|
| HTML5 | Estructura semántica del documento |
| CSS3 | Estilos, animaciones, CSS Grid, variables |
| JavaScript (Vanilla ES6+) | Lógica, fetch a APIs, DOM, eventos |

No se utilizó ningún framework ni librería externa.

---

## 🚀 Cómo usar

1. Abrir `index.html` directamente en el navegador.
2. Requiere conexión a internet para cargar las APIs y la fuente tipográfica.

> No se necesita servidor local ni instalación de dependencias.

---

## 👤 Autor

Proyecto final — Dashboard con dos APIs
Jose Torres & Camilo Pineda
