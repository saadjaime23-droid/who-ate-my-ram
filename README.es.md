<h1 align="center">who-ate-my-ram</h1>

<p align="center">
  <b>Mira qué apps se comen tu RAM, cuáles son un navegador disfrazado y qué puedes usar en su lugar.</b>
</p>

<p align="center">
  <img src="docs/demo.gif" width="820" alt="El reporte dibuja tu memoria como un módulo de RAM. Al marcar Visual Studio Code y Slack se liberan 2.9 GB.">
</p>

<p align="center">
  <a href="https://saadjaime23-droid.github.io/who-ate-my-ram/?lang=es">Prueba la demostración en tu navegador</a> &nbsp; | &nbsp; <a href="README.md">Read in English</a>
</p>

```sh
npx github:saadjaime23-droid/who-ate-my-ram
```

No hay nada más que instalar. Necesitas [Node.js](https://nodejs.org) 18 o más nuevo y [Git](https://git-scm.com), en Windows, macOS o Linux.

## Qué hace

Slack, Discord, Teams, Notion, VS Code, Spotify y WhatsApp para Windows corren sobre un motor de navegador. El administrador de tareas los muestra como una docena de procesos sueltos. Esta herramienta suma las piezas y te da un solo número por app.

- **Tu memoria como un módulo de RAM.** 512 cuadros; cada uno es una parte de lo que tienes instalado.
- **Navegadores disfrazados.** Revisa los archivos de cada app para encontrar Electron, CEF y Qt WebEngine, y le suma WebView2 y WebKit a la app que los abrió.
- **Lo que recuperarías.** Marca apps y mira cómo se vacían los cuadros.
- **Qué usar en su lugar.** Alternativas de código abierto sin navegador propio, para tu sistema, con sus desventajas escritas al lado.
- **Antes y después.** Guarda tus números, cambia algo y vuelve a medir.
- **Una imagen para compartir.** Con los nombres de tus apps o sin ellos.

## ¿Es seguro?

- Solo lee. Nunca cierra una app ni pide la contraseña de administrador.
- Nada sale de tu computadora: no hay telemetría, cuentas ni conexiones a internet.
- No tiene dependencias.
- Escribe un solo archivo, y solo si presionas **Guardar como mi "antes"**.

## ¿Qué tan exacto es?

Cuenta la memoria que solo esa app ocupa, que es lo que recuperas al cerrarla. En Linux cerramos apps reales y comparamos con lo que liberó el sistema: la diferencia fue de 2 a 4 MB en nueve pruebas.

**Lo que falta comprobar:** las [pruebas automáticas](https://github.com/saadjaime23-droid/who-ate-my-ram/actions/workflows/test.yml) la corren en Windows, macOS y Linux, pero nadie ha repetido ese experimento en Windows o macOS con apps de todos los días abiertas. Si tus números se ven mal, [avísanos](https://github.com/saadjaime23-droid/who-ate-my-ram/issues/new?template=wrong-number.yml).

## Agregar una app

El catálogo es un archivo JSON pequeño por app en [`catalog/`](catalog). [CONTRIBUTING.md](CONTRIBUTING.md) explica cómo. Puedes escribir en español.

Hecho con ayuda de IA (Claude). Licencia MIT.
