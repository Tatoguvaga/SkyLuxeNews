# Edición web de SkyLuxe Airway

Para Hostinger con PHP 8.2 o posterior, HTTPS obligatorio y allow_url_fopen activo. Probar primero en un subdominio vacío. Hacer copia de seguridad antes de reemplazar la web.

1. Junto a public_html, crea sky-private con permisos de lectura y escritura solo para la cuenta PHP. Copia allí index.html de la raíz del repositorio. La carpeta debe quedar fuera del directorio servido por el dominio.
2. Genera un hash desde una terminal de confianza con PHP. Usa una contraseña exclusiva y larga.
   
       read -rs clave
       printf '%s' "$clave" | php -r 'echo password_hash(stream_get_contents(STDIN), PASSWORD_DEFAULT), PHP_EOL;'
       unset clave

3. Crea sky-private/config.php con permisos 600. Sustituye los marcadores. Usa un token GitHub de acceso limitado solo a SkyLuxeNews con Contents y Pull requests de lectura. Sin token la edición manual funciona. Nunca subas secretos al repositorio.

       <?php
       return ['hash'=>'HASH_GENERADO','github'=>'TOKEN_DE_LECTURA'];

4. Conserva la web de simulación completa en public_html, incluido su index.html original, live.php, live.js, recursos y configuración privada. Copia únicamente admin.php e index.php del periódico a public_html, previa comprobación de conflictos. Guarda la plantilla index.html del periódico exclusivamente en sky-private. Excluye la portada y el panel de cachés públicas. No publiques editor.html ni noticias.js. Respalda sky-private al actualizar.
5. Entra por HTTPS en /admin.php. La sesión dura 30 minutos de inactividad. Al entrar o pulsar Actualizar bandeja se leen hasta 100 propuestas abiertas a main de ramas redaccion/ del mismo repositorio. Solo se importan identificadores nuevos con respecto a la base. El contenido se analiza como JSON sin ejecutar código. Las propuestas se copian una vez por URL. Los cambios posteriores en GitHub no reemplazan las ediciones locales.
6. Comprueba el original y revisa el enlace final si lo modificas. Marca la verificación y pulsa Aprobar y publicar. El resultado cambia en la web al recargar. Retirar oculta también del archivo. Las decisiones se guardan en Hostinger y no modifican GitHub. Las propuestas deben seguir abiertas hasta importarlas. Conviene cerrar periódicamente las ya procesadas en GitHub.
   
El histórico de noticias.js en main no se publica automáticamente. Para conservar una noticia anterior, introdúcela en Redactar noticia y apruébala. Los artículos de divulgación de la plantilla se mantienen. La automatización de ChatGPT sigue preparando propuestas, sin permisos para publicar en el servidor.

## Copia integrada del simulador

Descarga el repositorio completo. La carpeta `simulador/` contiene la copia de SkyLuxeAirway (commit `c45902b20d4eb9d9b5da464fce364923e67fbb89`). Para actualizar Hostinger, sigue `simulador/README.md` y combina los archivos de `simulador/public_html/` con el `public_html/` existente. Copia las actualizaciones de `simulador/private/` a la carpeta `private/` hermana, sin sustituir el archivo de configuración real. Si la base de datos ya está instalada, no vuelvas a importar las migraciones. Aplica después los pasos anteriores para el periódico: su plantilla `index.html` va a `sky-private/`, no a `public_html/`. No copies `hostinger/live.php`, porque el simulador tiene la versión vigente. No publiques `private/`, `database/` ni `sky-private/` en la raíz web. El botón Volver a noticias de la copia usa una ruta relativa válida tanto en la vista estática como en Hostinger.

## Un dominio y dos entradas

Configura el orden de índices en Hostinger para que / abra index.php. En servidores compatibles, ajusta la directiva en public_html/.htaccess conservando las demás reglas:

    DirectoryIndex index.php index.html

Comprueba que /index.html sigue abriendo la web original y que ninguna regla redirige esa ruta a /. El menú Simulación enlaza directamente a /index.html en la misma pestaña. Las direcciones antiguas del periódico con #Simulación y #directos también apuntan allí. Si la web original tiene enlaces a / que deban volver a simulación, ajústalos a /index.html. Prueba los accesos de cuenta, juegos y emisiones antes de cambiar el dominio público.

El periódico no gestiona vuelos ni consulta YouTube. Conserva el detector instalado de SkyLuxeAirway. El archivo live.php de esta carpeta es una copia anterior que no se debe desplegar. La vista estática de la raíz del repositorio incluye ahora una copia de la web de simulación en `simulador/public_html/`. El menú Simulación y el botón Volver a noticias permiten navegar entre las dos vistas. Las funciones PHP, la base de datos, la autenticación y la consulta de directos requieren Hostinger.

## Cuenta única de SkyLuxe

Noticias y Simulación utilizan los mismos `account.js`, `account.css` y `api.php` de `simulador/public_html/`, con la cookie de sesión existente `SKYLUXEID` y la base de datos de pilotos. No hay un segundo registro ni se necesitan nuevas migraciones para esta integración. Actualiza juntos `hostinger/index.php` en la raíz pública, la plantilla de noticias `index.html` en `sky-private/` y los archivos públicos del simulador. Conserva `private/config.php` y los datos existentes. La cuenta editorial de `admin.php` permanece independiente de las cuentas de los visitantes. Los artículos guardados siguen siendo locales al navegador.

En GitHub Pages los botones muestran un aviso de vista previa y no piden credenciales. En Hostinger, prueba el registro desde Noticias, abre Simulación y confirma que aparece Mi perfil; cierra sesión allí, vuelve a Noticias y comprueba que aparecen Iniciar sesión y Crear cuenta gratis. Repite el acceso desde Simulación hacia Noticias y verifica el correo de confirmación y recuperación.
