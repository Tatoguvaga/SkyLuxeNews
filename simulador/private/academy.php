<?php
// Incluido desde api.php tras verificar sesión y CSRF.
if(!isset($db,$cfg,$action))exit;
$admin=$me && $me['verified_at'] && (int)($cfg['academy_admin_id']??0)===(int)$me['id'];
$uid=$me?(int)$me['id']:0;
$base=json_decode(file_get_contents(__DIR__.'/../public_html/academy.json'),true,32,JSON_THROW_ON_ERROR);
$lessons=$base['lessons'];$drafts=[];
foreach(query('SELECT slug,published,draft FROM academy_lessons ORDER BY slug') as $row){
 $slug=$row['slug'];
 if($row['published'])$lessons[$slug]=json_decode($row['published'],true,16,JSON_THROW_ON_ERROR);
 if($admin&&$row['draft'])$drafts[$slug]=json_decode($row['draft'],true,16,JSON_THROW_ON_ERROR);
}
if($action==='academy_list'){
 $done=$uid?query('SELECT lesson FROM academy_progress WHERE pilot_id=?',[$uid])->fetchAll(PDO::FETCH_COLUMN):[];
 $attempts=$uid?query('SELECT exam,score,created_at AS date,errors FROM academy_attempts WHERE pilot_id=? ORDER BY id DESC LIMIT 100',[$uid])->fetchAll():[];
 $passed=$uid?query('SELECT DISTINCT exam FROM academy_attempts WHERE pilot_id=? AND score>=80',[$uid])->fetchAll(PDO::FETCH_COLUMN):[];
 $stats=$admin?query('SELECT COUNT(*) attempts,COUNT(DISTINCT pilot_id) students,ROUND(AVG(score)) average FROM academy_attempts')->fetch():null;
 reply(compact('admin','lessons','drafts','done','attempts','passed','stats','uid'));
}
if(!$uid)fail('Inicia sesión.',401);
if($action==='academy_upload'){
 if(!$admin)fail('Solo administración.',403);
 throttle('upload:'.$uid,40);
 $f=$_FILES['material'];
 if($f['error']!==UPLOAD_ERR_OK||$f['size']>8388608||!is_uploaded_file($f['tmp_name']))fail('No se pudo subir el archivo. Revisa el límite de PHP y el tamaño máximo de 8 MiB.');
 $mime=(new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
 $video=in_array($mime,['video/mp4','video/webm'],true);
 if(!$video&&!in_array($mime,['image/png','image/jpeg','application/pdf'],true))fail('Solo JPG, PNG, PDF, MP4 o WebM.');
 if(!$video&&$f['size']>2097152)fail('Máximo 2 MiB para imágenes y PDF.');
 if(!$video&&$mime!=='application/pdf'){
  $size=getimagesize($f['tmp_name']);
  if(!$size||$size[0]*$size[1]>16000000)fail('Imagen no válida o mayor de 16 megapíxeles.');
 }
 $fileId=bin2hex(random_bytes(16));
 query('INSERT INTO academy_files(file_id,mime,bytes) VALUES (?,?,?)',[$fileId,$mime,file_get_contents($f['tmp_name'])]);
 reply(['url'=>'material.php?id='.$fileId,'field'=>$video?'video':($mime==='application/pdf'?'pdf':'image')]);
}
if($action==='academy_edit'){
 if(!$admin)fail('Solo administración.',403);
 $id=value('id');$data=$input['lesson']??null;
 if(!preg_match('/^(l[1-6]_[1-7]|extra_[a-f0-9]{32})$/D',$id)||!is_array($data))fail('Revisa la lección.');
 foreach(['title','body','group','example','date'] as $k)if(!is_string($data[$k]??null)||trim($data[$k])==='')fail('Completa todos los campos.');
 if(strlen($data['title'])>110||strlen($data['group'])>90||!in_array($data['level']??0,[1,2,3,4,5,6],true))fail('Revisa el nivel o acorta el título.');
 foreach(['terms'=>5,'refs'=>1] as $k=>$min){
  if(!is_array($data[$k]??null)||count($data[$k])<$min||count($data[$k])>30||!array_is_list($data[$k]))fail('Revisa las preguntas y referencias.');
  foreach($data[$k] as $pair){
   if(!is_array($pair)||!is_string($pair[0]??null)||!is_string($pair[1]??null)||trim($pair[0])===''||trim($pair[1])==='')fail('Faltan datos.');
   if($k==='refs'&&!str_starts_with($pair[1],'https://'))fail('Usa referencias HTTPS.');
  }
 }
 if(count(array_unique(array_column($data['terms'],0)))!==count($data['terms']))fail('Evita respuestas repetidas.');
 $encoded=json_encode($data,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
 if(!empty($input['publish']))query('INSERT INTO academy_lessons(slug,published) VALUES (?,?) ON DUPLICATE KEY UPDATE published=VALUES(published),draft=NULL',[$id,$encoded]);
 else query('INSERT INTO academy_lessons(slug,draft) VALUES (?,?) ON DUPLICATE KEY UPDATE draft=VALUES(draft)',[$id,$encoded]);
 reply(['ok'=>true]);
}
if($action==='academy_done'){
 $id=value('id');if(!isset($lessons[$id]))fail('Lección desconocida.');
 query('INSERT INTO academy_progress(pilot_id,lesson) VALUES (?,?) ON DUPLICATE KEY UPDATE lesson=lesson',[$uid,$id]);
 reply(['ok'=>true]);
}
if($action==='academy_start'){
 $exam=value('exam');$pool=[];
 [$type,$key]=array_pad(explode(':',$exam,2),2,'');
 $count=['lesson'=>5,'module'=>15,'level'=>25,'final'=>50][$type]??0;
 if(!$count||strlen($exam)>100||($type==='final'&&$exam!=='final'))fail('Examen desconocido.');
 foreach($lessons as $id=>$item){
  $include=match($type){
   'lesson'=>$id===$key,'level'=>(string)$item['level']===$key,
   'module'=>isset($lessons[$key])&&$item['level']===$lessons[$key]['level']&&$item['group']===$lessons[$key]['group'],
   'final'=>true
  };
  if($include)foreach($item['terms'] as $i=>$pair)$pool[]=[$id,$i];
 }
 if(count($pool)<$count)fail('Faltan preguntas publicadas.');
 shuffle($pool);$items=array_slice($pool,0,$count);
 $nonce=bin2hex(random_bytes(16));
 $_SESSION['academy']=compact('nonce','items','exam')+['revision'=>hash('sha256',serialize($lessons))];
 reply(compact('nonce','items'));
}
if($action==='academy_finish'){
 $test=$_SESSION['academy']??null;
 if(!$test||!hash_equals($test['nonce'],value('nonce'))||$test['revision']!==hash('sha256',serialize($lessons)))fail('La evaluación cambió. Vuelve a abrirla.');
 $answers=$input['answers']??[];$errors=[];
 if(!is_array($answers)||count($answers)!==count($test['items']))fail('Completa todas las preguntas.');
 foreach($test['items'] as $j=>[$id,$i])if(($answers[$j]??null)!==$i)$errors[]=[$id,$i];
 $score=(int)floor(100*(count($answers)-count($errors))/count($answers));
 $db->beginTransaction();
 query('INSERT INTO academy_attempts(pilot_id,exam,score,errors) VALUES (?,?,?,?)',[$uid,$test['exam'],$score,json_encode($errors)]);
 query("INSERT INTO pilot_records(pilot_id,request_id,kind,title,score,detail) VALUES (?,UUID(),'quiz','SkyLuxe Academy',?,?)",[$uid,$score,$test['exam'].' · '.count($errors).' errores']);
 $db->commit();unset($_SESSION['academy']);reply(compact('score','errors'));
}
fail('Acción desconocida.');
