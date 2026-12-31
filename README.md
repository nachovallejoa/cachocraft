# CachoCraft — prototipo 0.1

Interfaz visual inicial para el launcher CachoCraft. Incluye navegación, biblioteca de ejemplo, selector visual de modpack, panel de estado y secciones placeholder.

## Requisitos
- Node.js 20 o superior
- npm

## Ejecutar
```bash
npm install
npm run dev
```

## Estado real
Este prototipo ya tiene una aplicación de escritorio Tauri que puede abrir Prism Launcher y mostrar información local del equipo. El catálogo, la descarga de modpacks y su instalación desde CachoCraft todavía no están implementados. El workflow de Windows incluye el motor oficial de Prism en el instalador.

## Arquitectura prevista
- React + TypeScript + Vite: interfaz.
- Tauri + Rust: aplicación de escritorio y acceso controlado al sistema.
- Adaptadores CurseForge y Modrinth: búsqueda, metadatos y descarga respetando sus API, permisos y licencias.
- Gestor de instancias: directorios aislados por modpack, manifiestos, versiones y copias de seguridad.
- Motor de lanzamiento: adaptador separado. La integración con TLauncher queda pendiente de verificar compatibilidad, términos y mecanismos de autenticación; no se implementa evasión de licencia ni autenticación.
- Optimizador: recomendaciones conservadoras y reversibles basadas en hardware y versión de Java.
- Telemetría local: CPU, RAM y estado de procesos; sin enviar datos personales.

## Próximas etapas
1. Configuración Tauri y puente frontend/backend.
2. Catálogo Modrinth y CurseForge con sus requisitos de API.
3. Instalador de instancias y dependencias.
4. Detección de Java y perfiles de memoria.
5. Integración de lanzamiento compatible con autenticación autorizada.
6. Métricas de rendimiento y actualizaciones.
