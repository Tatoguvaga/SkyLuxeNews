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

4. Copia admin.php, live.php e index.php de esta carpeta en public_html. Elimina conflictos con anteriores índices y reglas de redirección después de hacer copia. Excluye ambas rutas de la caché del alojamiento y CDN. No publiques editor.html, noticias.js ni sky-private. El archivo news.json se crea al guardar. Respalda sky-private y conserva sus datos al actualizar.
5. Entra por HTTPS en /admin.php. La sesión dura 30 minutos de inactividad. Al entrar o pulsar Actualizar bandeja se leen hasta 100 propuestas abiertas a main de ramas redaccion/ del mismo repositorio. Solo se importan identificadores nuevos con respecto a la base. El contenido se analiza como JSON sin ejecutar código. Las propuestas se copian una vez por URL. Los cambios posteriores en GitHub no reemplazan las ediciones locales.
6. Comprueba el original y revisa el enlace final si lo modificas. Marca la verificación y pulsa Aprobar y publicar. El resultado cambia en la web al recargar. Retirar oculta también del archivo. Las decisiones se guardan en Hostinger y no modifican GitHub. Las propuestas deben seguir abiertas hasta importarlas. Conviene cerrar periódicamente las ya procesadas en GitHub.
   
El histórico de noticias.js en main no se publica automáticamente. Para conservar una noticia anterior, introdúcela en Redactar noticia y apruébala. Los artículos de divulgación de la plantilla se mantienen. La automatización de ChatGPT sigue preparando propuestas, sin permisos para publicar en el servidor.

## SkyLuxe SIM

Actualiza también la plantilla privada index.html. En admin.php abre Gestionar vuelos para programar, editar o cancelar. Para otras plataformas o como respaldo, pulsa Activar directo en SIM. Al terminar pulsa Finalizar directo. Es un aviso manual y no controla el vídeo. Solo se permite uno activo. Usa únicamente enlaces públicos HTTPS sin credenciales para el vídeo y el seguimiento externo opcional.

La sección Simulación consulta index.php?sim=1 cada 20 segundos. Excluye esta ruta de la caché. Incluye sky-private/sim.json en las copias de seguridad. La versión HTML sin PHP muestra las actividades sin agenda.

### YouTube automático

Conserva private/connections.php y private/config.php de SkyLuxeAirway fuera de public_html, además de sky-private. El detector original usa skyYoutubeKey(), YouTube Data API v3 y cURL. Mantén la configuración de la clave en el servidor y los permisos de escritura para la caché en private. Excluye live.php de cachés públicas. Verifica que /live.php devuelve status ok. live puede ser null si no hay emisión.

Solo Simulación consulta el detector. El canal @SkyLuxeFlightSimulator tiene prioridad sobre avisos manuales. Se comprueban las últimas 50 subidas públicas con caché de 60 segundos y consulta del navegador cada 20 segundos más el tiempo de respuesta. No actives el aviso manual para un directo automático, ya que persistiría hasta finalizarlo en el panel.
