# Lollan's — Sistema Operativo de Fábrica

Web app interna para gestionar la fábrica de calzado de hogar de Lollan's
(Caravaca de la Cruz y Alhama de Murcia), sustituyendo el montaje actual de
Monday.com + Make + Query Pro + Dropbox + Trello + Excel.

**Uso principal: móvil.** La mayoría de las personas que capturan datos trabajan
de pie y con las manos ocupadas.

## Estado

App en `app/`: funciona completa en el navegador con **datos de ejemplo**, guardados en cada dispositivo.
Falta el servidor que comparta los datos entre personas.

    cd app && python3 -m http.server 8000     # abrir http://localhost:8000

| Archivo | Qué hace |
|---|---|
| `app/js/datos.js` | Personas, secciones, capacidades y datos de ejemplo |
| `app/js/store.js` | Estado único, cálculos (qué llega al camión) y acciones |
| `app/js/ui.js` | Piezas comunes: anillo de avance, hoja, iconos, navegación |
| `app/js/direccion.js` | Hoy, Prioridades, Fábrica, Nota, Negocio |
| `app/js/reparto.js` · `puesto.js` · `oficina.js` | Ruta y aparadoras · Puestos · Carga, Material, Pedidos, Estudio |
| `app/js/comercial.js` · `calendario.js` · `equipo.js` | Pedidos en marcha, clientes y logotipos · Calendario de citas y camiones · Qué tiene cada persona |

Las caras de las aparadoras son imágenes generadas, no personas reales.

El asistente (`app/js/asistente.js`, `voz.js`) usa el reconocimiento de voz del propio navegador y contesta por reglas
con los datos de la app; no llama a ningún modelo de IA.

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/analisis/01-radiografia-operativa.md`](docs/analisis/01-radiografia-operativa.md) | Análisis completo: flujos, tableros, automatizaciones, datos y plan |
| [`docs/presentaciones/radiografia-operativa.html`](docs/presentaciones/radiografia-operativa.html) | La misma información como presentación navegable |

## Las dos rutas industriales

    Pedido → Nota de fabricación → Corte → Reparto → Aparado externo
                                                          │
                                          ┌───────────────┴───────────────┐
                            Caravaca · Inyección PVC        Alhama · Vulcanizado caucho
                                          └───────────────┬───────────────┘
                                                          │
                                        Vías → Embalaje → Almacén → Expedición

El enrutado depende del cliente: `Lollans → Inyección`, `Saez → Vulcanizado`.

## Fuentes

Toda la información procede de la documentación de Notion de Lollan's:
el Sistema Operativo Empresarial (secciones 00–11 y sus seis bases maestras),
el Manual Operativo de Monday.com, la guía del equipo de corte, la página
Organización con Monday, la Documentación general por secciones y el Flujo de
Producción de la fábrica.

## Servidor

- `app/js/config.js` vacío = datos de ejemplo guardados en el móvil. Al desplegar se sustituye por `{ url, clave }` (clave pública de Supabase, nunca la de servicio).
- Con `abierta: true` en `config.js` no hay claves: todos eligen persona y comparten la copia de prueba `prueba_abierta`. Solo para datos de ejemplo.
- `app/js/nube.js`: entrada con clave y estado compartido (`app_state`, fila `fabrica`) con número de versión.
- `app/js/mezcla.js`: une los cambios de dos personas sobre la misma versión.
- Alta de personas: Dirección saca un código de un solo uso en Perfil → Equipo; la función `activar` lo cambia por la clave que elige cada uno.
