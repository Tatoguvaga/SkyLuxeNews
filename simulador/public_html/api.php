<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function reply(array $data,int $code=200):never{
 http_response_code($code);
 echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
 exit;
}
function fail(string $msg,int $code=400):never{reply(['error'=>$msg],$code);}
function query(string $sql,array $args=[]):PDOStatement{
 global $db;
 $st=$db->prepare($sql);$st->execute($args);return $st;
}
function value(string $k):string{
 global $input;
 return is_string($input[$k]??null)?$input[$k]:'';
}
function throttle(string $key,int $max):void{
 global $cfg;
 $id=hash_hmac('sha256',$key,$cfg['password']);
 query('INSERT INTO pilot_limits VALUES (?,1,DATE_ADD(NOW(),INTERVAL 15 MINUTE))
 ON DUPLICATE KEY UPDATE hits=IF(expires<=NOW(),1,hits+1),expires=IF(expires<=NOW(),DATE_ADD(NOW(),INTERVAL 15 MINUTE),expires)',[$id]);
 if(query('SELECT hits FROM pilot_limits WHERE fingerprint=?',[$id])->fetchColumn()>$max)
  fail('Demasiados intentos. Espera 15 minutos.',429);
 if(random_int(1,40)===1)query('DELETE FROM pilot_limits WHERE expires<NOW() LIMIT 500');
}
function rotateSession():void{
 $_SESSION=[];session_regenerate_id(true);$_SESSION['csrf']=bin2hex(random_bytes(32));
}
function hashPassword():string{
 $p=value('password');
 if(strlen($p)<12||strlen($p)>72||str_contains($p,chr(0)))fail('Usa entre 12 y 72 bytes de contraseña.');
 return password_hash($p,PASSWORD_DEFAULT);
}
function sendLink(array $u,string $purpose):void{
 if(!function_exists("mail")){error_log("SkyLuxe: mail no disponible");return;}
 global $cfg;
 $token=bin2hex(random_bytes(32));
 query('REPLACE INTO pilot_tokens (pilot_id,purpose,digest,expires) VALUES (?,?,?,DATE_ADD(NOW(),INTERVAL 30 MINUTE))',[$u['id'],$purpose,hash('sha256',$token)]);
 $link=rtrim($cfg['base'],'/').'/index.html#'.$purpose.'='.$token;
 $title=$purpose==='verify'?'Confirma tu correo':'Restablece tu clave';
 if(!mail($u['email'],'SkyLuxe Airway - '.$title,"$title en los siguientes 30 minutos.\n$link\nSi no lo has solicitado, ignora el mensaje.",'From: '.$cfg['from']))
  error_log('SkyLuxe: correo de cuenta no aceptado por el servidor');
}
try{
 require_once dirname(__DIR__).'/private/connections.php';
 try { $cfg=skyConfig(); }
 catch(SkyConfigError $err) { reply(['enabled'=>false,'reason'=>$err->getMessage()]); }
 if(!skyAccountsReady($cfg))reply(['enabled'=>false,'reason'=>empty($cfg['enabled'])?'cuentas_desactivadas':'config_incompleta']);
 if(($_SERVER['HTTPS']??'')!=='on'&&!in_array($_SERVER['REMOTE_ADDR'],['127.0.0.1','::1'],true))fail('Utiliza HTTPS.',403);
 session_name('SKYLUXEID');
 session_start(['use_strict_mode'=>1,'use_only_cookies'=>1,'cookie_secure'=>true,'cookie_httponly'=>true,'cookie_samesite'=>'Lax','cookie_path'=>'/']);
 if(($_SESSION['last']??0)<time()-3600)rotateSession();
 $_SESSION['last']=time();
 $db=skyDatabase($cfg);
 $me=null;
 if(isset($_SESSION['id'])){
  $me=query('SELECT id,nickname,email,verified_at,created_at FROM pilots WHERE id=? AND version=?',[$_SESSION['id'],$_SESSION['version']])->fetch();
  if(!$me)rotateSession();
 }
 if($_SERVER['REQUEST_METHOD']==='GET')reply(['enabled'=>true,'user'=>$me,'csrf'=>$_SESSION['csrf'],'owner'=>$cfg['owner'],'contact'=>$cfg['contact']]);
 if($_SERVER['REQUEST_METHOD']!=='POST'||!hash_equals($_SESSION['csrf'],$_SERVER['HTTP_X_CSRF_TOKEN']??''))fail('Sesión caducada. Recarga la página.',403);
 $input=isset($_FILES['material'])?['action'=>'academy_upload']:json_decode(file_get_contents('php://input',false,null,0,120000),true,8);
 if(!is_array($input))fail('Solicitud no válida.');
 $action=value('action');
 if($action==='logout'){rotateSession();reply(['ok'=>true]);}
 if(in_array($action,['login','register','forgot','resend'],true)){
  $email=strtolower(trim(value('email')));
  throttle('ip:'.$_SERVER['REMOTE_ADDR'],45);
  if(strlen($email)>254||!filter_var($email,FILTER_VALIDATE_EMAIL))fail('Revisa el correo.');
  throttle(($action==='login'?'login:':'mail:').$email,$action==='login'?10:4);
  $user=query('SELECT * FROM pilots WHERE email=?',[$email])->fetch();
  if($action==='login'){
   $valid=password_verify(value('password'),$user['passhash']??'$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi');
   if(!$valid||!$user)fail('Correo o contraseña incorrectos.',401);
   rotateSession();$_SESSION['id']=$user['id'];$_SESSION['version']=$user['version'];reply(['ok'=>true]);
  }
  if($action==='register'){
   $nick=trim(value('nick'));
   if(!preg_match('/^[\p{L}0-9_\-]{3,24}$/uD',$nick)||empty($input['accept']))fail('Usa un alias de 3 a 24 letras, números, guiones o guiones bajos y acepta las condiciones.');
   $hash=hashPassword();
   try{query('INSERT INTO pilots(nickname,email,passhash) VALUES (?,?,?)',[$nick,$email,$hash]);}
   catch(PDOException $e){if($e->getCode()==='23000')fail('No se pudo crear la cuenta. Cambia el alias o recupera tu acceso.');throw $e;}
   $user=['id'=>$db->lastInsertId(),'email'=>$email];
   rotateSession();$_SESSION['id']=$user['id'];$_SESSION['version']=1;
  }
  if($user&&($action==='forgot'||empty($user['verified_at'])))sendLink($user,$action==='forgot'?'reset':'verify');
  reply(['ok'=>true]);
 }
 if(in_array($action,['verify','reset'],true)){
  throttle('token:'.$_SERVER['REMOTE_ADDR'],30);
  $db->beginTransaction();
  $id=query('SELECT pilot_id FROM pilot_tokens WHERE digest=? AND purpose=? AND expires>NOW() FOR UPDATE',[hash('sha256',value('token')),$action])->fetchColumn();
  if(!$id)fail('Enlace inválido o caducado. Solicita otro.');
  if($action==='reset'){
   query('UPDATE pilots SET passhash=?,version=version+1,verified_at=COALESCE(verified_at,NOW()) WHERE id=?',[hashPassword(),$id]);
   query('DELETE FROM pilot_tokens WHERE pilot_id=?',[$id]);
  }else{
   query('UPDATE pilots SET verified_at=NOW() WHERE id=?',[$id]);
   query("DELETE FROM pilot_tokens WHERE pilot_id=? AND purpose='verify'",[$id]);
  }
  $db->commit();if($action==='reset')rotateSession();reply(['ok'=>true]);
 }
 if(str_starts_with($action,'academy_'))require dirname(__DIR__).'/private/academy.php';
 if(!$me)fail('Inicia sesión.',401);
 $uid=$me['id'];
 if($action==='delete'){
  throttle('delete:'.$uid,6);
  if(!password_verify(value('password'),query('SELECT passhash FROM pilots WHERE id=?',[$uid])->fetchColumn()))fail('Contraseña incorrecta.');
  query('DELETE FROM pilots WHERE id=?',[$uid]);rotateSession();reply(['ok'=>true]);
 }
 if($action==='save'){
  throttle('save:'.$uid,120);
  $kind=value('kind');$score=$input['score']??null;
  if(!in_array($kind,['mayday','quiz','calculation','practice'],true)||!preg_match('/^[a-f0-9-]{36}$/D',value('key'))||
    !trim(value('title'))||strlen(value('title'))>120||strlen(value('detail'))>4096||
    ($kind==='calculation'?$score!==null:(!is_int($score)||$score<0||$score>100)))fail('Resultado no válido.');
  query('INSERT INTO pilot_records(pilot_id,request_id,kind,title,score,detail) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE request_id=request_id',[$uid,value('key'),$kind,value('title'),$score,value('detail')]);
  reply(['ok'=>true]);
 }
 if($action==='history'){
  $cursor=max(0,(int)($input['before']??0));
  $records=query('SELECT id,kind,title,score,detail,created_at FROM pilot_records WHERE pilot_id=? AND (?=0 OR id<?) ORDER BY id DESC LIMIT 21',[$uid,$cursor,$cursor])->fetchAll();
  $stats=query("SELECT COUNT(*) total, SUM(kind='mayday') games, SUM(kind='calculation') calculations, SUM(kind IN ('quiz','practice')) tests, MAX(IF(kind='mayday',score,NULL)) best, SUM(score) xp FROM pilot_records WHERE pilot_id=?",[$uid])->fetch();
  reply(['records'=>array_slice($records,0,20),'more'=>count($records)>20,'stats'=>$stats]);
 }
 fail('Acción desconocida.');
}catch(Throwable $e){if(isset($db)&&$db->inTransaction())$db->rollBack();error_log('SkyLuxe API: '.get_class($e));fail('Cuentas no disponibles temporalmente.',503);}
