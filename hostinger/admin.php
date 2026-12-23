<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'");
header('Referrer-Policy: no-referrer');
date_default_timezone_set('Europe/Madrid');
function stop($message,$code=400){http_response_code($code);exit($message);}
function esc($x){return htmlspecialchars((string)$x,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function saveFile($path,$data){
 $tmp=tempnam(dirname($path),'sk');
 if(!$tmp || file_put_contents($tmp,json_encode($data,JSON_THROW_ON_ERROR))===false || !rename($tmp,$path))stop('Error de almacenamiento',500);
}
$dir=dirname(__DIR__).'/sky-private';
if(!is_file("$dir/config.php"))stop('Panel sin configurar',503);
$config=require "$dir/config.php";
session_name('sky_editor');
session_set_cookie_params(['secure'=>true,'httponly'=>true,'samesite'=>'Strict','path'=>'/']);
session_start();
if(($_SESSION['last']??time())<time()-1800)$_SESSION=[];
$csrf=$_SESSION['csrf']??=bin2hex(random_bytes(32));
$post=$_SERVER['REQUEST_METHOD']==='POST';
if($post&&!hash_equals($csrf,$_POST['csrf']??''))stop('Sesión caducada. Recarga el panel.',403);
$action=$post?($_POST['action']??''):'';
function back($msg){
 $_SESSION['notice']=$msg;
 header('Location: admin.php',true,303);exit;
}
if($action==='logout'){$_SESSION=[];session_destroy();header('Location: admin.php',true,303);exit;}
$token='<input type="hidden" name="csrf" value="'.$csrf.'">';
if($action==='login'){
 $lock=fopen("$dir/login.lock",'c');
 if(!$lock||!flock($lock,LOCK_EX))stop('No disponible',503);
 $path="$dir/login.json";
 $tries=array_filter(is_file($path)?json_decode(file_get_contents($path),true):[],fn($t)=>$t>time()-300);
 if(count($tries)>=8)stop('Espera cinco minutos.',429);
 if(!password_verify($_POST['password']??'',$config['hash'])){
  $tries[]=time();saveFile($path,array_values($tries));back('Contraseña incorrecta');
 }
 saveFile($path,[]);session_regenerate_id(true);
 $_SESSION=['last'=>time(),'sync'=>true];back('Sesión iniciada');
}
$notice=$_SESSION['notice']??'';
unset($_SESSION['notice']);
ob_start();
?>
<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Redacción | SkyLuxe Airway</title>
<style>
body{background:#091e37;color:white;max-width:820px;margin:auto;padding:5%;font:16px/1.55 system-ui}
strong,a,h2{color:#ffca75}strong{font:bold italic 22px Arial}
article{background:#113457;padding:20px;margin:18px 0;border-radius:12px;overflow-wrap:anywhere}
button,input,textarea,select{padding:12px;border:0;border-radius:6px;font:inherit;margin:6px 0}
input:not([type=checkbox]),textarea,select{display:block;width:100%;box-sizing:border-box}
button{background:#dcecff;cursor:pointer;font-weight:bold}button.gold{background:#ffca75}
summary{cursor:pointer}label{display:block;margin:10px 0}
</style>
<strong>SKYLUXE AIRWAY</strong> · Redacción
<p role="status"><?=esc($notice)?></p>
<?php if(empty($_SESSION['last'])): ?>
<h1>Acceso privado</h1>
<form method="post"><?=$token?><label>Contraseña<input type="password" name="password" required autocomplete="current-password"></label>
<button class="gold" name="action" value="login">Entrar</button></form>
<?php exit;endif;
$_SESSION['last']=time();
function api($route){
 global $config;
 $options=['http'=>['timeout'=>6,'follow_location'=>0,'header'=>"User-Agent: SkyLuxeAirway\r\nAuthorization: Bearer ".$config['github']."\r\nAccept: application/vnd.github+json"]];
 $raw=@file_get_contents('https://api.github.com/repos/Tatoguvaga/SkyLuxeNews/'.$route,false,stream_context_create($options));
 if(!$raw)throw new RuntimeException();
 return json_decode($raw,true,32,JSON_THROW_ON_ERROR);
}
function entries($sha){
 if(!preg_match('/^[a-f0-9]{40}$/D',$sha))throw new RuntimeException();
 $raw=base64_decode(api('contents/noticias.js?ref='.$sha)['content'],true);
 if(!preg_match('/^\s*window\.noticias\s*=\s*(\[.*\])\s*;?\s*$/sD',$raw,$m))throw new RuntimeException();
 return json_decode($m[1],true,16,JSON_THROW_ON_ERROR);
}
$fields=['titulo'=>'Titular','fecha'=>'Fecha de la fuente','fuente'=>'Organismo','url'=>'Enlace oficial','resumen'=>'Resumen','texto'=>'Noticia','contexto'=>'SkyLuxe te lo explica'];
$photos=[2=>'Cabina',3=>'Ala',4=>'Aterrizaje',6=>'Viajeros',7=>'Aeropuerto',10=>'Avión en vuelo'];
function cleanItem($in){
 global $fields,$photos;
 $n=[];
 foreach($fields as $key=>$name){
  if(!is_string($in[$key]??null)||trim($in[$key])===''||strlen($in[$key])>16000)return null;
  $n[$key]=trim($in[$key]);
 }
 if(!filter_var($n['url'],FILTER_VALIDATE_URL)||!str_starts_with($n['url'],'https://')||parse_url($n['url'],PHP_URL_USER)!==null)return null;
 $d=DateTimeImmutable::createFromFormat('!Y-m-d',$n['fecha']);
 if(!$d||$d->format('Y-m-d')!==$n['fecha']||$d>new DateTimeImmutable())return null;
 if(!isset($photos[$in['foto']??0]))return null;
 $n['foto']=(int)$in['foto'];
 return $n;
}
$incoming=[];$warning='';
if($action==='sync'||!empty($_SESSION['sync'])){
 unset($_SESSION['sync']);
 try{
  if(empty($config['github']))throw new RuntimeException();
  foreach(api('pulls?state=open&base=main&per_page=100') as $pr){
   if(($pr['head']['repo']['full_name']??'')!=='Tatoguvaga/SkyLuxeNews'||!str_starts_with($pr['head']['ref'],'redaccion/'))continue;
   $base=array_column(entries($pr['base']['sha']),'id');
   foreach(entries($pr['head']['sha']) as $row){
    if(in_array($row['id'],$base,true))continue;
    $item=cleanItem($row);
    if(!$item){$warning='Hay propuestas con campos inválidos.';continue;}
    $incoming[hash('sha256',$row['url'])]=$item;
   }
  }
 }catch(Throwable $e){$warning='No se pudo completar la sincronización. Comprueba el acceso de lectura a GitHub.';}
}
$lock=fopen("$dir/news.lock",'c');
if(!$lock||!flock($lock,LOCK_EX))stop('Almacenamiento no disponible',503);
$file="$dir/news.json";
$db=is_file($file)?json_decode(file_get_contents($file),true,32,JSON_THROW_ON_ERROR):[];
if(!is_array($db))stop('Archivo inválido',500);
foreach($incoming as $id=>$item){
 if(!isset($db[$id])&&!in_array($item['url'],array_column($db,'url'),true))
 $db[$id]=$item+['id'=>$id,'status'=>'Pendiente','revision'=>1];
}
if($incoming)saveFile($file,$db);
if($action==='sync')back($warning?:'Bandeja actualizada');
if(in_array($action,['save','approve','reject'],true)){
 $id=$_POST['id']??'';
 if($id==='')$id=bin2hex(random_bytes(16));
 elseif(!isset($db[$id])||$db[$id]['revision']!==(int)($_POST['revision']??0))stop('Otra sesión modificó la noticia. Recarga el panel.',409);
 if($action==='reject'&&isset($db[$id])){$db[$id]['status']='Archivada';$db[$id]['revision']++;}
 else{
  $item=cleanItem($_POST);
  if(!$item)stop('Revisa los campos, la fecha y el enlace HTTPS.');
  foreach($db as $key=>$other)if($key!==$id&&$other['url']===$item['url'])stop('Fuente duplicada.');
  $publish=$action==='approve';
  if($publish&&empty($_POST['checked']))stop('Confirma que verificaste la fuente.');
  $db[$id]=$item+['id'=>$id,'revision'=>($db[$id]['revision']??0)+1,'status'=>$publish?'Publicada':'Pendiente','edicion'=>date(DATE_ATOM)];
 }
 saveFile($file,$db);back('Noticia guardada · '.$db[$id]['status']);
}
$simPath="$dir/sim.json";
$flights=is_file($simPath)?json_decode(file_get_contents($simPath),true,32,JSON_THROW_ON_ERROR):[];
if(str_starts_with($action,'sim-')){
 $key=$_POST['flight']??'';
 if($key!==''&&!isset($flights[$key]))stop('Vuelo inexistente',409);
 $prev=$flights[$key]??[];
 if(($prev['version']??0)!==(int)($_POST['version']??0))stop('Recarga los vuelos',409);
 $state=$prev['state']??'scheduled';
 if($action==='sim-cancel'&&$state==='scheduled')unset($flights[$key]);
 elseif($action==='sim-stop'&&$state==='live'){
  $flights[$key]['state']='done';
  $flights[$key]['version']++;
 }elseif(in_array($action,['sim-save','sim-start'],true)&&$state!=='done'){
  $f=[];
  foreach(['origin','destination','plane','simulator','start','stream','map'] as $name){
   $v=trim($_POST[$name]??'');
   if(($name!=='map'&&$v==='')||strlen($v)>($name==='stream'||$name==='map'?1024:90))stop('Revisa los datos del vuelo');
   $f[$name]=$v;
  }
  foreach(['stream','map'] as $field){
   $url=$f[$field];
   if($url!==''&&(!filter_var($url,FILTER_VALIDATE_URL)||!str_starts_with($url,'https://')||parse_url($url,PHP_URL_USER)!==null))stop('Usa un enlace HTTPS público');
  }
  $date=DateTimeImmutable::createFromFormat('!Y-m-d\\TH:i',$f['start']);
  if(!$date||$date->format('Y-m-d\\TH:i')!==$f['start'])stop('Fecha no válida');
  $f['start']=$date->format(DATE_ATOM);
  if($action==='sim-start'){
   if(in_array('live',array_column($flights,'state'),true))stop('Finaliza primero el vuelo activo',409);
   $state='live';
  }
  $key=$key?:bin2hex(random_bytes(10));
  $flights[$key]=$f+['state'=>$state,'version'=>($prev['version']??0)+1];
 }else stop('Acción no disponible',409);
 saveFile($simPath,$flights);
 back('Simulación actualizada');
}
flock($lock,LOCK_UN);
?>
<form method="post"><?=$token?><button name="action" value="sync">Actualizar bandeja</button>
<a href="/">Ver portada</a> <button name="action" value="logout">Salir</button></form>
<p><?=esc($warning)?></p>
<details><summary><strong>SkyLuxe SIM · Gestionar vuelos</strong></summary>
<p>Usa enlaces públicos, nunca claves de emisión. YouTube se detecta automáticamente. Activa el aviso manual solo como respaldo o para otras plataformas. Finaliza los avisos manuales al terminar.</p>
<?php foreach([''=>[]]+array_reverse($flights,true) as $key=>$f):
$st=$f['state']??'scheduled';?>
<article><details><summary><?=esc($key?(['live'=>'En directo','scheduled'=>'Programado','done'=>'Finalizado'][$st].' · '.$f['origin'].' → '.$f['destination']):'Nuevo vuelo')?></summary>
<p><?=esc($f['start']??'')?></p>
<?php if($st!=='done'):?>
<form method="post"><?=$token?><input type="hidden" name="flight" value="<?=esc($key)?>"><input type="hidden" name="version" value="<?=$f['version']??0?>">
<?php foreach(['origin'=>'Origen','destination'=>'Destino','plane'=>'Avión','simulator'=>'Simulador','start'=>'Salida prevista (Madrid)','stream'=>'Enlace público del directo','map'=>'Seguimiento virtual (opcional)'] as $k=>$label):?>
<label><?=$label?><input name="<?=$k?>" type="<?=['start'=>'datetime-local','stream'=>'url','map'=>'url'][$k]??'text'?>" <?=$k==='map'?'':'required'?> value="<?=esc(substr($f[$k]??'',0,$k==='start'?16:1024))?>"></label>
<?php endforeach?>
<button name="action" value="sim-save"><?=$key?'Guardar cambios':'Programar vuelo'?></button>
<?php if($st==='live'):?><button name="action" value="sim-stop" formnovalidate>Finalizar directo</button>
<?php else:?><button name="action" value="sim-start" class="gold">Activar directo en SIM</button>
<?php if($key):?><button name="action" value="sim-cancel" formnovalidate>Cancelar vuelo</button><?php endif;endif?>
</form><?php endif?></details></article>
<?php endforeach?></details>
<?php foreach(['Pendiente'=>'Pendientes','Nueva'=>'Redactar noticia','Publicada'=>'Publicadas','Archivada'=>'Archivadas'] as $state=>$title):
$list=$state==='Nueva'?[[]]:array_filter($db,fn($n)=>$n['status']===$state);?>
<h2><?=$title?> <?=count($list)?></h2>
<?php foreach(array_reverse($list) as $n):?>
<article><details><summary><?=esc($n['titulo']??'Nueva noticia')?> · <?=esc($n['fecha']??'')?></summary>
<?php if($n):?><p><a target="_blank" rel="noopener noreferrer" href="<?=esc($n['url'])?>">Consultar original en <?=esc(parse_url($n['url'],PHP_URL_HOST))?> ↗</a></p><?php endif?>
<form method="post"><?=$token?><input type="hidden" name="id" value="<?=esc($n['id']??'')?>"><input type="hidden" name="revision" value="<?=$n['revision']??0?>">
<?php foreach($fields as $k=>$label):?><label><?=$label?>
<?php if(in_array($k,['texto','resumen','contexto'])):?><textarea rows="6" required name="<?=$k?>"><?=esc($n[$k]??'')?></textarea>
<?php else:?><input required name="<?=$k?>" type="<?=['fecha'=>'date','url'=>'url'][$k]??'text'?>" value="<?=esc($n[$k]??'')?>"><?php endif?></label><?php endforeach?>
<label>Imagen<select name="foto"><?php foreach($photos as $k=>$v):?><option value="<?=$k?>" <?=($n['foto']??0)===$k?'selected':''?>><?=$v?></option><?php endforeach?></select></label>
<label><input name="checked" type="checkbox"> Verifiqué la fuente y el contenido</label>
<button class="gold" name="action" value="approve">Aprobar y publicar</button>
<?php if($state!=='Publicada'):?><button name="action" value="save">Guardar borrador</button><?php endif?>
<?php if($n&&$state!=='Archivada'):?><button name="action" value="reject" formnovalidate><?=$state==='Publicada'?'Retirar de portada y archivo público':'Rechazar'?></button><?php endif?>
</form></details></article>
<?php endforeach;endforeach;?>
