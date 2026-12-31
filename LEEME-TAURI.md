# Crear el .exe de CachoCraft para Windows

1. Subí los cambios a la rama `main` de GitHub.
2. Abrí **Actions** y esperá que termine **Build Windows app**. También podés iniciarlo desde **Run workflow**.
3. En esa ejecución, descargá el artefacto **CachoCraft-windows-x64**. Incluye el instalador y `CachoCraft-portable-windows-x64.zip`.

El workflow descarga el paquete portátil oficial de Prism Launcher 12.0.0 para Windows x64, comprueba su checksum y lo incluye junto al instalador; no hace falta subir los binarios de Prism al repositorio. La versión se cambia en `.github/workflows/build-windows.yml`.

La primera vez, Prism puede pedir idioma, Java y una cuenta Microsoft. Se necesita WebView2; los `.exe` no están firmados, así que SmartScreen puede mostrar una advertencia. El ZIP portable debe extraerse completo y conservar la carpeta `prism` junto a `CachoCraft.exe`.
