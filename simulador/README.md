# SkyLuxe Airway

Juegos y herramientas para simulación aérea. La portada, MAYDAY, el cuestionario y las herramientas de vuelo funcionan como invitado. El botón **Guardar en mi perfil** ofrece registro o inicio de sesión sin salir de la actividad. El resultado pendiente se conserva mientras la página siga abierta.

## Actualización en Hostinger con configuración existente

Ejecuta `python3 scripts/hosting.py` para crear un ZIP de actualización. Haz una copia de seguridad. Extrae el ZIP en el directorio del dominio que contiene **private y public_html**. Combina las carpetas sin borrarlas. No extraigas el ZIP en public_html. El ZIP excluye config.php y config.example.php, la caché y los SQL. Conserva tu archivo private/config.php con las credenciales de producción. No tienes que renombrar nada ni importar otra vez la base de datos.

Las cuentas, la academia y YouTube comparten private/connections.php. Actualiza ese archivo junto con los PHP públicos. Elimina los archivos de prueba y el ZIP del alojamiento. Comprueba /live.php y /api.php. Si aparece conexion_privada_ausente, revisa que private/connections.php esté al nivel de private/academy.php. El estado enabled de las cuentas es independiente de la clave de YouTube.

## Instalación nueva en Hostinger desde el repositorio

1. Haz una copia de la web anterior. Selecciona PHP 8.2 o superior con PDO MySQL y sesiones. Activa HTTPS y la redirección a HTTPS antes de habilitar cuentas.
2. Crea una base MySQL vacía y un usuario exclusivo para la aplicación. En phpMyAdmin importa en orden `database/001_accounts.sql` y `database/002_academy.sql`. El usuario de ejecución necesita SELECT, INSERT, UPDATE y DELETE sobre esas cuatro tablas.
3. Copia **el contenido de public_html** a la raíz pública del dominio. Conserva la carpeta `private` como hermana de `public_html`, fuera de la raíz pública. No subas el repositorio completo a una carpeta pública. Si la ruta privada de tu alojamiento es distinta, ajusta la variable $file en api.php.
4. Solo si no existe config.php, en el servidor copia `private/config.example.php` a `private/config.php`. Configura host, nombre de base, usuario, contraseña, URL HTTPS de la raíz sin barra final, remitente de correo autorizado, titular y correo de contacto. Limita la lectura al proceso de PHP y al propietario. No subas credenciales a GitHub.
5. Comprueba el envío con mail() del alojamiento. Verifica los enlaces de confirmación y recuperación con un buzón de prueba. Revisa las condiciones y la información de privacidad antes de abrir el registro. Configura enabled en true para probar en un entorno privado y después en producción. Si no hay configuración, las funciones públicas siguen disponibles.
6. Comprueba que `/api.php` devuelve JSON y nunca muestra código PHP. Excluye la API de cualquier caché del alojamiento. Usa la URL canónica del dominio también en los enlaces de correo.

## Pruebas

Ejecuta `php -l public_html/api.php` y `php -l private/config.example.php`. En una instalación de pruebas con una base aislada y correo de prueba, ejecuta `TEST_URL=https://tu-dominio-de-pruebas python3 tests/accounts.py`. Crea y borra dos cuentas temporales. Comprueba manualmente el correo, cambio de contraseña, caducidad de enlaces y guardado desde el navegador. Si se interrumpe la prueba, revisa las cuentas test_ en la base de pruebas.

## Alcance

- El historial de cada piloto contiene únicamente lo que decide guardar. La bitácora local de MAYDAY permanece independiente. No se importan automáticamente partidas anteriores.
- El usuario puede guardar al registrarse. La verificación de correo es opcional para el historial privado. Los enlaces duran 30 minutos. La sesión caduca tras una hora de inactividad o antes si lo determina el alojamiento.
- Los XP son personales y proceden del navegador. Se suman puntuaciones sobre 100 por partida, cuestionario y práctica. Los cálculos no generan XP. No hay clasificación competitiva, certificados, suscripciones ni administración de cursos en esta entrega.
- Las cuentas requieren PHP y MySQL. GitHub Pages y las vistas estáticas no ejecutan esta API.

## SkyLuxe Academy

La opción **Aprendizaje** abre `public_html/academia.html`. Desde HTTP o HTTPS, incluso sin MySQL, se puede probar el curso completo. No abras el HTML directamente con file:// porque carga el temario desde JSON. El progreso de práctica se guarda en el navegador. No se transfiere automáticamente al iniciar sesión.

### Actualizar una instalación de Hostinger

1. Haz copia de la web y de la base. Actualiza el **contenido** de `public_html` y añade `private/academy.php` y `private/connections.php` junto a la configuración privada. Conserva tu `private/config.php` original. No copies credenciales al repositorio.
2. Si ya importaste la primera migración, importa solo `database/002_academy.sql` en la misma base. En una instalación nueva importa primero `001_accounts.sql`. Las tablas nuevas se crean sin borrar los registros anteriores.
3. En `private/config.php` añade la opción `'academy_admin_id'=>0,` dentro del array. Cero mantiene el editor desactivado. Para activarlo, crea y verifica tu cuenta por correo y consulta su **id numérico** en la tabla pilots. Confirma la identidad y sustituye 0 por ese número. El registro nunca otorga permisos de edición automáticamente.
4. Activa las cuentas según las instrucciones anteriores. Entra con esa cuenta y abre **Aprendizaje → Administrar**. Si ves «práctica local» en vez del perfil, comprueba la API y las migraciones. Desactiva la caché en api.php.
5. Comprueba la lectura desde otro navegador sin sesión y prueba el guardado con una segunda cuenta de alumno.

### Contenidos y evaluaciones

- El curso inicial tiene seis niveles y doce módulos. Se puede estudiar en orden o buscar por tema. La lectura y la práctica de lección son abiertas. Con el servidor configurado, los exámenes de módulo, nivel y final requieren sesión. La ficha de progreso distingue lecturas y evaluaciones.
- El editor permite crear lecciones en los seis niveles, asignar un módulo por nombre, importar TXT UTF-8, escribir ejemplos, modificar preguntas, adjuntar una imagen y un PDF, subir vídeos MP4 o WebM de hasta 8 MiB, enlazar vídeos de YouTube y añadir bibliografía. Para preguntas se usa una línea por pareja de respuesta y descripción, separadas por una barra vertical. Las alternativas se generan a partir de los otros términos. Cada módulo requiere tres lecciones para su prueba. Conserva al menos cinco lecciones en cada nivel.
- Los cambios se guardan en MySQL. Un borrador no sustituye al contenido publicado. Los adjuntos JPG, PNG y PDF requieren Fileinfo, hasta 2 MiB por archivo y límites adecuados de PHP y MySQL. Se sirven solo al formar parte de una lección publicada. Los archivos sustituidos permanecen en la base. Sube solo materiales propios o con autorización.
- Las pruebas usan 5, 15, 25 y 50 preguntas con aprobado del 80 %. El servidor corrige los intentos de cuentas conectadas. Solo se admite una evaluación simultánea por sesión. La academia muestra los últimos 100 intentos y la cuenta conserva el historial. El certificado imprimible acredita la finalización interna tras completar lecturas, aprobar seis niveles y el examen final. No es una licencia, prueba supervisada ni titulación oficial.
- El contenido inicial es introductorio y utiliza referencias internacionales. No se debe usar para operar aeronaves reales. Los capítulos citados no sustituyen normativa local ni instrucción profesional.

Pruebas de contenido y navegación con Node: `node tests/academy.cjs`. En el alojamiento de pruebas comprueba PHP con `php -l private/academy.php` y `php -l public_html/material.php`. Verifica también creación de borradores, publicación, adjuntos, corrección y permisos antes de habilitar los servicios para terceros.

### Prácticas y vídeos de la academia

Las 39 lecciones iniciales incluyen una práctica antes de la evaluación. Los vídeos de fuerzas, rumbo, radiales y descenso duran 15 segundos y llevan explicaciones en pantalla sin audio. Estas actividades y vídeos incluidos funcionan sin MySQL.

Para actualizar Hostinger, copia el contenido actualizado de `public_html` y sustituye `private/academy.php` y `private/connections.php` fuera de la carpeta pública. Conserva tu `private/config.php`. Si ya aplicaste las dos migraciones anteriores, no necesitas cambiar el esquema.

Para añadir vídeos propios, abre el editor con una cuenta de administrador verificada, selecciona la lección, adjunta el vídeo o pega el enlace de YouTube, guarda y publica. Comprueba el resultado como visitante. Para archivos de 8 MiB, activa Fileinfo y configura PHP con `upload_max_filesize` de al menos 8M y `post_max_size` de al menos 16M. En MySQL usa `max_allowed_packet` de al menos 16M.


### Directos de SkyLuxe

Publica juntos private/connections.php, public_html/index.html, public_html/live.js y public_html/live.php. Sin API funcionan los enlaces a @SkyLuxeFlightSimulator. Para activar la consulta de emisiones públicas, habilita YouTube Data API v3 en Google Cloud y restringe una clave a esa API. Configura YOUTUBE_API_KEY en el servidor o añade `'youtube_api_key'=>'TU_CLAVE',` al array de private/config.php solo en el alojamiento. No uses la clave de emisión de OBS. No subas secretos al repositorio.

Requiere PHP 8, cURL y escritura en private para skyluxe-youtube-cache.json. Excluye live.php de cachés públicas. La respuesta JSON incluye status ok si se pudo consultar el canal o link si solo hay enlaces. La ventana consulta cada minuto las 50 publicaciones más recientes de la lista de subidas. Puede haber retrasos u omisiones. Los enlaces al canal permanecen disponibles. El chat requiere HTTPS y que YouTube permita insertarlo. Comprueba con un vuelo público que el vídeo permite inserción y que cerrar la ventana detiene el reproductor.

### Diagnóstico de Directos en Hostinger

Abre /live.php después de actualizar. El valor ok de status indica que YouTube respondió, incluso si live es null. Con status link, consulta reason.

- config_ausente, config_sin_acceso o config_formato indican un problema al leer private/config.php. Debe devolver un array PHP.
- clave_ausente o clave_invalida indican que se debe revisar youtube_api_key o YOUTUBE_API_KEY.
- ip_restringida indica que Google rechazó la IP de salida. Comprueba con Hostinger qué IP utiliza PHP para comunicarse con Google.
- restriccion_clave o api_deshabilitada indican que se debe revisar YouTube Data API v3 en el proyecto de Google Cloud.
- cache_sin_acceso o curl_ausente indican que se debe revisar el acceso a la caché privada o la extensión cURL de PHP.
- conexion, cuota, canal_no_encontrado, lista_no_disponible y youtube_* identifican fallos al consultar el canal. No publiques registros que contengan credenciales.

La plantilla config.example.php no sustituye al config.php de producción. Actualizar la web no requiere borrar archivos de configuración ni volver a importar una base ya instalada. Los archivos de prueba de IP y diagnóstico inicial se pueden retirar tras verificar la instalación.
