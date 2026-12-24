<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'none'; sandbox");
header('Cache-Control: private, max-age=3600');
http_response_code(404);
$id=$_GET['id']??'';
if(!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id))exit;
try{
 require_once dirname(__DIR__).'/private/connections.php';
 $cfg=skyConfig();
 if(!skyAccountsReady($cfg))exit;
 $db=skyDatabase($cfg);
 $st=$db->prepare('SELECT mime,OCTET_LENGTH(bytes) AS total FROM academy_files WHERE file_id=?');
 $st->execute([$id]);$row=$st->fetch(PDO::FETCH_ASSOC);
 if(!$row||!in_array($row['mime'],['image/png','image/jpeg','application/pdf','video/mp4','video/webm'],true))exit;
 $refs=$db->query('SELECT published FROM academy_lessons WHERE published IS NOT NULL');
 $visible=false;
 while($doc=$refs->fetchColumn()){
  $l=json_decode($doc,true);
  if(in_array('material.php?id='.$id,[$l['image']??null,$l['pdf']??null,$l['video']??null],true)){$visible=true;break;}
 }
 if(!$visible)exit;
 http_response_code(200);
 header('Content-Type: '.$row['mime']);
 if($row['mime']==='application/pdf')header('Content-Disposition: attachment; filename="SkyLuxe-'.$id.'.pdf"');
 $size=(int)$row['total'];$start=0;$end=$size-1;
 header('Accept-Ranges: bytes');
 if(isset($_SERVER['HTTP_RANGE'])&&preg_match('/^bytes=([0-9]*)-([0-9]*)$/D',$_SERVER['HTTP_RANGE'],$m)){
  if($m[1]==='')$start=max(0,$size-(int)$m[2]);
  else{
   $start=(int)$m[1];
   if($m[2]!=='')$end=min($end,(int)$m[2]);
  }
  if($start>$end){http_response_code(416);header("Content-Range: bytes */$size");exit;}
  http_response_code(206);header("Content-Range: bytes $start-$end/$size");
 }
 $length=$end-$start+1;
 header('Content-Length: '.$length);
 if($_SERVER['REQUEST_METHOD']==='HEAD')exit;
 $part=$db->prepare('SELECT SUBSTRING(bytes,?,?) FROM academy_files WHERE file_id=?');
 $part->execute([$start+1,$length,$id]);
 echo $part->fetchColumn();
}catch(Throwable $e){http_response_code(503);}
