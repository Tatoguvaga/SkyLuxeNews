<?php
ini_set('display_errors','0');
header('Cache-Control: no-store');
$dir=dirname(__DIR__).'/sky-private';
$template=file_get_contents("$dir/index.html");
$file="$dir/news.json";
$db=is_file($file)?json_decode(file_get_contents($file),true,32,JSON_THROW_ON_ERROR):[];
$live=[];
foreach($db as $item){
 if($item['status']!=='Publicada')continue;
 unset($item['status'],$item['revision']);
 $live[]=$item;
}
// La vista estática usa rutas de la copia integrada; en Hostinger ambos espacios comparten la API de la raíz.
$template=str_replace(['simulador/public_html/account.','data-preview="true"'],['account.','data-preview="false"'],$template);
echo str_replace('<script src="noticias.js"></script>','<script>window.noticias = '.json_encode($live,JSON_HEX_TAG|JSON_THROW_ON_ERROR).';</script>',$template);
