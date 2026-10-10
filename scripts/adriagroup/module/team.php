<?php
declare(strict_types=1);

/** Country-local staff records; the encrypted access store remains authoritative. */
trait AdriaTeam
{
    private function dto(array $row,string $country,array $state): array
    {
        $id=$row['id'];
        $row=array_replace($row,$state['profiles'][$country][$id]??[]);
        unset($row['password_hash'],$row['sessions']);
        $row['role']=$row['role']??'moderator';
        $row['confirmation']=$row['email']!==''?$row['email']:$row['login_name'];
        $row['revision']=hash_hmac('sha256',json_encode($row,JSON_THROW_ON_ERROR),$this->configuration['key']);
        return $row;
    }
    public function permissions(): array
    {
        $code=@file_get_contents($this->root . '/admin/index.php')?:'';
        preg_match_all('/canDo\s*\(\s*[\'"]([a-z0-9_-]+)[\'"]\s*\)/',$code,$matches);
        // Include the native tab permission map, not an invented fixed assignment list.
        if (preg_match('/\$tabPerms\s*=\s*\[(.*?)\];/s',$code,$map)) {
            preg_match_all('/=>\s*[\'"]([a-z0-9_-]+)[\'"]/',$map[1],$tabs);
            $matches[1]=array_merge($matches[1],$tabs[1]);
        }
        $out=[['id'=>'all','label'=>'Teljes országos hozzáférés']];
        foreach(array_unique($matches[1]) as $id) if(!in_array($id,['all','admin_only'],true))
            $out[]=['id'=>$id,'label'=>str_replace(['-','_'],' ',$id)];
        return $out;
    }
    public function saveAccount(string $country,array $input): array
    {
        $this->country($country);
        $a=$input['account']??null;
        if(!is_array($a)) throw new InvalidArgumentException('Hiányzó munkatársadatok.');
        $id=$input['id']??null;
        $existing=null;
        foreach(array_merge(...array_values(array_intersect_key($this->accounts($country),array_flip(['admins','moderators'])))) as $row)
            if($row['id']===$id) $existing=$row;
        if($id!==null&&!$existing) throw new InvalidArgumentException('A munkatárs már nem található.');
        $role=$a['role']??'moderator';
        if(!in_array($role,['admin','moderator'],true)) throw new InvalidArgumentException('Érvénytelen szerepkör.');
        $clean=['role'=>$role,'active'=>$a['active']??true];
        if(!is_bool($clean['active'])) throw new InvalidArgumentException('Érvénytelen állapot.');
        foreach(['name','login_name','email','private_email','private_name','nickname','birthday','phone','phone_secondary','whatsapp','viber',
            'messenger_url','facebook_url','instagram_url','tiktok_url','linkedin_url','social_url'] as $field) {
            $value=$a[$field]??($existing[$field]??'');
            if(!is_string($value)||strlen($value)>512||preg_match('/[\x00-\x1f]/',$value))
                throw new InvalidArgumentException('Érvénytelen munkatársadat: '.$field);
            $clean[$field]=trim($value);
        }
        if($clean['name']===''||$clean['login_name']==='') throw new InvalidArgumentException('Név és belépési név szükséges.');
        if($existing && $clean['login_name']!==$existing['login_name']) throw new InvalidArgumentException('A belépési név nem módosítható; az adatlap többi mezője szerkeszthető.');
        foreach(['email','private_email'] as $field) if($clean[$field]!==''&&!filter_var($clean[$field],FILTER_VALIDATE_EMAIL))
            throw new InvalidArgumentException('Érvénytelen e-mail-cím.');
        if($clean['birthday']!=='') {
            $d=DateTimeImmutable::createFromFormat('!Y-m-d',$clean['birthday']);
            if(!$d||$d->format('Y-m-d')!==$clean['birthday']||$clean['birthday']>gmdate('Y-m-d'))
                throw new InvalidArgumentException('Érvénytelen születésnap.');
        }
        foreach(['messenger_url','facebook_url','instagram_url','tiktok_url','linkedin_url','social_url'] as $field) if($clean[$field]!=='') {
            $url=parse_url($clean[$field]);
            if(!filter_var($clean[$field],FILTER_VALIDATE_URL)||!$url||($url['scheme']??'')!=='https'||empty($url['host'])||isset($url['user'])||isset($url['pass']))
                throw new InvalidArgumentException('A közösségi hivatkozás teljes HTTPS-cím legyen.');
        }
        $perms=$a['permissions']??($existing['permissions']??[]);
        if(!is_array($perms)||!array_is_list($perms)||count($perms)>100) throw new InvalidArgumentException('Érvénytelen jogosultságlista.');
        foreach($perms as $p) if(!is_string($p)||!preg_match('/^[a-z][a-z0-9_-]{0,63}$/D',$p))
            throw new InvalidArgumentException('Érvénytelen jogosultság.');
        $clean['permissions']=array_values(array_unique($perms));
        $pw=$input['password']??'';
        if(!is_string($pw)||strlen($pw)>1024||($pw!==''&&strlen($pw)<12)||strpos($pw,"\0")!==false)
            throw new InvalidArgumentException('Az új jelszó legalább 12 karakter legyen.');
        if(!$existing&&$pw==='') throw new InvalidArgumentException('Új fiókhoz kezdeti jelszó szükséges.');
        if($pw!==''&&$existing&&empty($existing['managed'])) throw new InvalidArgumentException('A régi fiók jelszava csak a saját országos adminban cserélhető.');
        $id=$existing['id']??('n-'.bin2hex(random_bytes(16)));
        // The access-store lock serializes quotas, role changes and all team writers.
        $this->store->transaction(function(array &$state) use($country,$existing,$id,$input,$clean,$pw): void {
            $people=$this->accountSnapshot($country,$state);
            if($existing) {
                $current=null;
                foreach(array_merge($people['admins'],$people['moderators']) as $r) if($r['id']===$id) $current=$r;
                if(!$current||!is_string($input['revision']??null)||!hash_equals($current['revision'],$input['revision']))
                    throw new InvalidArgumentException('Az adatlap megváltozott. Töltsd újra a szerkesztés előtt.');
            }
            $target=$clean['role']==='admin'?'admins':'moderators';
            $others=array_filter($people[$target],fn(array $r):bool=>$r['id']!==$id);
            if(count($others)>=($target==='admins'?5:15)) throw new InvalidArgumentException('Az országos keret legfeljebb 5 főadmin és 15 moderátor.');
            foreach(array_merge($people['admins'],$people['moderators']) as $r)
                if($r['id']!==$id&&strcasecmp($r['login_name'],$clean['login_name'])===0) throw new InvalidArgumentException('Ez a belépési név már foglalt.');
            $state['profiles'][$country][$id]=$clean;
            if(!$existing||!empty($existing['managed'])) {
                $record=$state['staff'][$country][$id]??['id'=>$id,'managed'=>true,'country_code'=>$country];
                if($pw!=='') {$record['password_hash']=password_hash($pw,PASSWORD_DEFAULT);$record['must_change_password']=true;}
                $state['staff'][$country][$id]=array_replace($record,$clean);
            }
            unset($state['sessions'][$country][$id]);
            $state['audit'][]=['event'=>'staff_saved','country'=>$country,'id'=>$id,'role'=>$clean['role'],'at'=>gmdate('c')];
            $state['audit']=array_slice($state['audit'],-2000);
        });
        return $this->accounts($country);
    }
    public function setActive(string $country,array $input): array
    {
        foreach(array_merge($this->accounts($country)['admins'],$this->accounts($country)['moderators']) as $r)
            if($r['id']===($input['id']??'')) return $this->saveAccount($country,[
                'id'=>$r['id'],'revision'=>$input['revision']??'','account'=>array_replace($r,['active'=>$input['active']??null])]);
        throw new InvalidArgumentException('A munkatárs nem található.');
    }
    public function sendBoss(string $country,array $input): array
    {
        $this->country($country);
        $subject=$input['subject']??'';$body=$input['body']??'';
        if(!is_string($subject)||!is_string($body)||trim($subject)===''||trim($body)===''||strlen($subject)>240||strlen($body)>8000
            ||preg_match('/[\x00-\x1f]/',$subject)||strpos($body,"\0")!==false) throw new InvalidArgumentException('Tárgy és üzenet szükséges (legfeljebb 240 / 8000 karakter).');
        $this->store->transaction(function(array &$state) use($country,$input,$subject,$body): void {
            $people=$this->accountSnapshot($country,$state);$found=false;
            foreach(array_merge($people['admins'],$people['moderators']) as $r) if($r['id']===($input['recipient_id']??'')&&$r['active']) $found=true;
            if(!$found) throw new InvalidArgumentException('A címzett nem aktív ebben az országban.');
            $state['messages'][$country][]=['id'=>bin2hex(random_bytes(16)),'recipient_id'=>$input['recipient_id'],
                'subject'=>trim($subject),'body'=>trim($body),'sent_at'=>gmdate('c'),'read_at'=>null];
            if(count($state['messages'][$country])>1000) throw new InvalidArgumentException('Az ország postaládája megtelt; az üzenetet nem küldtük el.');
            $state['audit'][]=['event'=>'boss_message_sent','country'=>$country,'recipient_id'=>$input['recipient_id'],'at'=>gmdate('c')];
            $state['audit']=array_slice($state['audit'],-2000);
        });
        return $this->accounts($country);
    }
    public function messages(string $country,?string $recipient=null): array
    {
        $this->country($country);
        $rows=$this->store->read()['messages'][$country]??[];
        if($recipient!==null) $rows=array_values(array_filter($rows,fn(array $r):bool=>$r['recipient_id']===$recipient));
        return array_slice(array_reverse($rows),0,100);
    }
    public function acknowledge(string $country,string $recipient,string $id): void
    {
        $this->country($country);
        $this->store->transaction(function(array &$state) use($country,$recipient,$id): void {
            foreach($state['messages'][$country]??[] as $i=>$m) if($m['id']===$id&&$m['recipient_id']===$recipient) {
                $state['messages'][$country][$i]['read_at']=$m['read_at']??gmdate('c');return;
            }
            throw new InvalidArgumentException('Az üzenet nem található a saját postaládában.');
        });
    }
    public function staffLogin(string $country,string $username,string $password): ?string
    {
        $this->country($country);
        return $this->store->transaction(function(array &$state) use($country,$username,$password): ?string {
            $bucket=hash('sha256',($_SERVER['REMOTE_ADDR']??'local').$country);
            $attempts=array_filter($state['attempts'][$bucket]??[],fn(int $at):bool=>$at>time()-600);
            if(count($attempts)>=10) return null;
            $state['attempts'][$bucket]=array_merge($attempts,[time()]);
            foreach($state['staff'][$country]??[] as $id=>$r) {
                if(!empty($r['deleted'])||empty($r['active'])||strcasecmp($r['login_name'],$username)!==0||!password_verify($password,$r['password_hash'])) continue;
                $token='adr:'.bin2hex(random_bytes(32));
                $state['sessions'][$country][$id]=[['hash'=>hash('sha256',$token),'expires'=>time()+28800]];
                unset($state['attempts'][$bucket]);return $token;
            }
            return null;
        });
    }
    public function staffSession(string $country,string $token): ?array
    {
        $this->country($country);$state=$this->store->read();
        foreach($state['sessions'][$country]??[] as $id=>$sessions) foreach($sessions as $s)
            if($s['expires']>time()&&hash_equals($s['hash'],hash('sha256',$token))) {
                $r=$state['staff'][$country][$id]??null;
                if(!$r||!empty($r['deleted'])||empty($r['active'])) return null;
                return $this->authDto($this->dto($r,$country,$state),true);
            }
        return null;
    }
    private function authDto(array $row,bool $managed): array
    {
        return ['role'=>$row['role']==='admin'&&in_array('all',$row['permissions'],true)?'admin':'moderator',
            'name'=>$row['name'],'uname'=>$row['login_name'],'perms'=>$row['permissions'],
            'nexus_id'=>$row['id'],'nexus_role'=>$row['role'],'nexus_managed'=>$managed,
            'must_change_password'=>$row['must_change_password']??false];
    }
    public function filterUser(string $country,array $user): ?array
    {
        $this->country($country);$state=$this->store->read();
        foreach($this->accountSnapshot($country,$state) as $list) foreach($list as $row) {
            if(($user['role']==='admin'&&$row['id']==='primary')||($user['role']==='moderator'&&$row['login_name']===($user['uname']??''))) {
                if(empty($row['active'])) return null;
                $managed=isset($state['profiles'][$country][$row['id']]['permissions']);
                if($managed) return $this->authDto($row,true);
                return $user+['nexus_id'=>$row['id'],'nexus_role'=>$row['role'],'nexus_managed'=>false];
            }
        }
        return null;
    }
    public function changeOwnPassword(string $country,string $id,string $password): void
    {
        $this->country($country);
        if(strlen($password)<12||strlen($password)>1024||strpos($password,"\0")!==false) throw new InvalidArgumentException('Legalább 12 karakteres új jelszó szükséges.');
        $this->store->transaction(function(array &$state) use($country,$id,$password): void {
            if(empty($state['staff'][$country][$id])||!empty($state['staff'][$country][$id]['deleted'])) throw new InvalidArgumentException('Ez nem Nexusban létrehozott fiók.');
            if(password_verify($password,$state['staff'][$country][$id]['password_hash'])) throw new InvalidArgumentException('A kezdeti jelszó helyett másik új jelszót adj meg.');
            $state['staff'][$country][$id]['password_hash']=password_hash($password,PASSWORD_DEFAULT);
            $state['staff'][$country][$id]['must_change_password']=false;
            unset($state['sessions'][$country][$id]);
        });
    }
}
