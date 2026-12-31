<h1 align="center">who-ate-my-ram</h1>

<p align="center">
  <b>Mira qué apps se comen tu RAM, cuáles son un navegador disfrazado y qué puedes usar en su lugar.</b>
</p>

<p align="center">
  <img src="docs/demo.gif" width="820" alt="Una rueda de reconocimiento con tus apps abiertas, dibujadas como monstruos tan altos como la memoria que se comieron. Ocho llevan lentes y bigote falso.">
</p>

<p align="center">
  <a href="https://saadjaime23-droid.github.io/who-ate-my-ram/es/">Prueba la demostración en tu navegador</a> &nbsp; | &nbsp; <a href="README.md">Read in English</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/who-ate-my-ram"><img src="https://img.shields.io/npm/v/who-ate-my-ram?label=npm&color=e2591b" alt="Versión en npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2f6fde" alt="Licencia MIT"></a>
</p>

```sh
npx who-ate-my-ram
```

No hay nada más que instalar. Necesitas [Node.js](https://nodejs.org) 18 o más nuevo, en Windows, macOS o Linux. Si contesta que no encuentra `npx`, lo que falta es Node.js.

<details>
<summary><b>¿Primera vez? Paso a paso</b></summary>

**Windows**

1. Presiona la tecla Windows, escribe `cmd` y presiona Enter. No uses PowerShell: puede negarse a correr `npx`.
2. Pega `winget install OpenJS.NodeJS.LTS`.
3. Cierra esa ventana y abre otra. Solo una ventana nueva se entera de lo que instalaste.
4. Pega el comando de arriba. La primera vez pregunta si puede descargar el programa: escribe `y` y presiona Enter.

**Mac**

1. Instala Node.js desde [su página](https://nodejs.org/en/download).
2. Abre Terminal y pega el comando de arriba. La primera vez pregunta si puede descargar el programa: escribe `y` y presiona Enter.

**Ubuntu, Linux Mint o Debian**

1. Abre una terminal y pega `sudo apt install -y nodejs npm`. Luego `node --version` tiene que contestar 18 o más. En Arch Linux es `sudo pacman -S nodejs npm`.
2. Pega el comando de arriba.

El reporte se abre en tu navegador. Al terminar, regresa a la ventana y presiona Ctrl+C.

</details>

## Qué hace

Slack, Discord, Teams, Notion, VS Code, Spotify y WhatsApp para Windows corren sobre un motor de navegador. El administrador de tareas los muestra como una docena de procesos sueltos. Esta herramienta suma las piezas y te da un solo número por app.

- **Una fila de sospechosos.** Cada app abierta es un monstruo tan alto como la memoria que se comió. Si trae lentes y bigote falso, es un navegador disfrazado.
- **Navegadores descubiertos por sus archivos.** Revisa lo que trae cada app para encontrar Electron, CEF y Qt WebEngine, y le suma WebView2 y WebKit a la app que los abrió.
- **Lo que recuperarías.** Manda sospechosos a su casa y mira cómo se vacía tu memoria.
- **Qué usar en su lugar.** Alternativas de código abierto sin navegador propio, para tu sistema, con sus desventajas escritas al lado.
- **Antes y después.** Guarda tus números, cambia algo y vuelve a medir.
- **Una imagen para compartir.** Con los nombres de tus apps o sin ellos.

<p align="center">
  <img src="docs/stick.png" width="820" alt="Tu memoria dibujada como un módulo de RAM con 512 cuadritos, con un color para cada tipo de app.">
</p>

<p align="center"><sub>Las imágenes muestran una computadora de ejemplo con números inventados.</sub></p>

## ¿Es seguro?

- Solo lee. Nunca cierra una app ni pide la contraseña de administrador.
- Nada sale de tu computadora: no hay telemetría, cuentas ni conexiones a internet.
- No tiene dependencias.
- Escribe un solo archivo, y solo si presionas **Guardar como mi "antes"**.

## ¿Qué tan exacto es?

Cuenta la memoria que solo esa app ocupa, que es lo que recuperas al cerrarla. En Linux cerramos apps reales y comparamos con lo que liberó el sistema: la diferencia fue de 2 a 4 MB en nueve pruebas.

En Windows y Mac abrimos Chrome con páginas que ocupan memoria, en máquinas de GitHub, y comparamos tres veces la herramienta con lo que dice cada sistema de los mismos procesos. La mayor diferencia fue de 3 MB sobre unos 500. [Aquí está el script](scripts/accuracy.js).

**Lo que falta comprobar:** nadie lo ha repetido en una computadora con Windows o Mac y apps de todos los días abiertas. Si tus números se ven mal, [avísanos](https://github.com/saadjaime23-droid/who-ate-my-ram/issues/new?template=wrong-number.yml).

## Para leer más

- [Qué apps usan Electron y cómo saber si la tuya lo usa](https://saadjaime23-droid.github.io/who-ate-my-ram/es/que-apps-usan-electron/)
- [Alternativas ligeras a las apps de Electron](https://saadjaime23-droid.github.io/who-ate-my-ram/es/alternativas-a-apps-electron/)
- [Por qué Discord consume mucha RAM y qué puedes hacer](https://saadjaime23-droid.github.io/who-ate-my-ram/es/por-que-discord-consume-mucha-ram/)

## Agregar una app

El catálogo es un archivo JSON pequeño por app en [`catalog/`](catalog). [CONTRIBUTING.md](CONTRIBUTING.md) explica cómo. Puedes escribir en español.

Si te descubrió una sorpresa en tu computadora, una estrella ayuda a que otros la encuentren.

Hecho con ayuda de IA. Licencia MIT.
