<?php
declare(strict_types=1);

// Solo se publican códigos conocidos. No incluir mensajes de PHP o del proveedor.
final class SkyConfigError extends RuntimeException {}

function skyConfig(): array {
    $file=__DIR__.'/config.php';
    if (!is_file($file)) throw new SkyConfigError('config_ausente');
    if (!is_readable($file)) throw new SkyConfigError('config_sin_acceso');
    ob_start();
    try {
        $config=require $file;
        if (!is_array($config)) throw new SkyConfigError('config_formato');
        return $config;
    } catch (Throwable $e) {
        throw new SkyConfigError('config_formato');
    } finally {
        ob_end_clean();
    }
}

function skyAccountsReady(array $config): bool {
    if (empty($config['enabled'])) return false;
    foreach (['dsn','user','password','base','from','contact','owner'] as $name) {
        $value=$config[$name]??null;
        if (!is_string($value)||trim($value)===''||str_contains($value,'CAMBIAR')) return false;
    }
    return true;
}

function skyDatabase(array $config): PDO {
    $db=new PDO($config['dsn'],$config['user'],$config['password'],[
        PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES=>false,
        PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC
    ]);
    $db->exec("SET time_zone='+00:00'");
    return $db;
}

function skyYoutubeKey(): string {
    $key=trim((string)getenv('YOUTUBE_API_KEY'));
    if ($key==='') {
        $config=skyConfig();
        $key=$config['youtube_api_key']??'';
        if (!is_string($key)) throw new SkyConfigError('clave_invalida');
        $key=trim($key);
    }
    if ($key==='') throw new SkyConfigError('clave_ausente');
    if (preg_match('/[[:space:]]/', $key)) throw new SkyConfigError('clave_invalida');
    return $key;
}
