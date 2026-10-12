<?php
declare(strict_types=1);
require_once __DIR__ . '/file-store.php';
require_once __DIR__ . '/native-source.php';
require_once __DIR__ . '/core.php';
require_once __DIR__ . '/mail.php';
require_once __DIR__ . '/country-registry.php';

final class AdriaFileNexus
{
    use AdriaCountryRegistry;
    public AdriaFileStore $store;
    public function __construct(private string $root,private string $private,private string $key)
    {
        $this->store = new AdriaFileStore($private,$key);
    }
    public static function defaults(): array
    {
        return ['imap_host'=>'mailcluster.loopia.se','imap_port'=>993,'imap_user'=>'',
            'smtp_host'=>'mailcluster.loopia.se','smtp_port'=>465,'smtp_user'=>'','from_email'=>'',
            'phone'=>'','messenger_url'=>'','tiktok_url'=>'','legal_disclaimer'=>''];
    }
    public function settings(string $country,bool $secret=false): array
    {
        $this->assertCountry($country);
        $s = $this->store->read()['settings'][$country] ?? [];
        $s += self::defaults();
        $s['has_imap_password'] = !empty($s['imap_password']);
        $s['has_smtp_password'] = !empty($s['smtp_password']);
        if (!$secret) unset($s['imap_password'],$s['smtp_password']);
        return $s;
    }
    public function revision(string $country): string
    {
        return hash_hmac('sha256',json_encode($this->settings($country,true),JSON_THROW_ON_ERROR),$this->key);
    }
    public function saveSettings(string $country,array $input): array
    {
        $this->assertCountry($country);
        $this->store->transaction(function(array &$state) use($country,$input): void {
            $s = ($state['settings'][$country] ?? []) + self::defaults();
            if (isset($input['_expected_revision'])) {
                $snapshot=$s;
                $snapshot['has_imap_password']=!empty($snapshot['imap_password']);
                $snapshot['has_smtp_password']=!empty($snapshot['smtp_password']);
                $revision=hash_hmac('sha256',json_encode($snapshot,JSON_THROW_ON_ERROR),$this->key);
                if (!is_string($input['_expected_revision']) || !hash_equals($revision,$input['_expected_revision']))
                    throw new InvalidArgumentException('A beállítások másik ablakban megváltoztak. Nem írtuk felül őket; töltsd újra az ország adatait.');
            }
            foreach (array_keys(self::defaults()) as $name) {
                if (!array_key_exists($name,$input)) continue;
                if (str_ends_with($name,'_port')) {
                    if (!is_scalar($input[$name]) || !ctype_digit((string)$input[$name])) throw new InvalidArgumentException('Érvénytelen port.');
                    $s[$name]=(int)$input[$name]; continue;
                }
                if (!is_string($input[$name]) || strlen($input[$name])>($name==='legal_disclaimer'?16000:512)
                    || strpos($input[$name],"\0")!==false) throw new InvalidArgumentException('Érvénytelen beállítás.');
                $s[$name]=trim($input[$name]);
            }
            foreach (['imap_host','smtp_host'] as $name) if (!preg_match('/^[a-z0-9.-]+\.loopia\.se$/Di',$s[$name])) throw new InvalidArgumentException('Csak Loopia levelezőszerver használható.');
            if ($s['imap_port']!==993 || !in_array($s['smtp_port'],[465,587],true)) throw new InvalidArgumentException('Csak titkosított levelezési port használható.');
            if ($s['from_email']!=='' && !filter_var($s['from_email'],FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Érvénytelen feladói cím.');
            foreach (['imap_user','smtp_user','from_email'] as $name) if (preg_match('/[\r\n]/',$s[$name])) throw new InvalidArgumentException('Érvénytelen postafiókadat.');
            foreach (['messenger_url'=>['m.me','messenger.com','www.messenger.com'],'tiktok_url'=>['tiktok.com','www.tiktok.com']] as $name=>$hosts) {
                if ($s[$name]==='') continue; $url=parse_url($s[$name]);
                if (($url['scheme']??'')!=='https' || !in_array($url['host']??'',$hosts,true)
                    || isset($url['user']) || isset($url['pass'])) throw new InvalidArgumentException('Érvénytelen közösségi hivatkozás.');
            }
            foreach (['imap_password','smtp_password'] as $name) {
                $pw=$input[$name]??'';
                if (!is_string($pw) || strlen($pw)>2048 || preg_match('/[\r\n\x00]/',$pw)) throw new InvalidArgumentException('Érvénytelen postafiókjelszó.');
                if ($pw!=='') $s[$name]=$pw;
            }
            $state['settings'][$country]=$s;
            $state['audit'][]=['event'=>'settings_saved','country'=>$country,'at'=>gmdate('c')];
            $state['audit']=array_slice($state['audit'],-2000);
        });
        return ['settings'=>$this->settings($country),'settings_revision'=>$this->revision($country)];
    }
    /** Country-specific HMAC keys; no FTP passwords or account hashes cross the bridge. */
    public function source(string $country,string $action='accounts',array $payload=[]): array
    {
        $this->assertCountry($country);
        $domains=['hu'=>'szakmester.hu','ro'=>'masterbun.ro','de'=>'fachmeister.eu','at'=>'fachmeister.eu',
            'rs'=>'mojmajstor.eu','hr'=>'mojmajstor.eu','si'=>'mojmajstor.eu','me'=>'mojmajstor.eu','ba'=>'mojmajstor.eu','mk'=>'mojmajstor.eu',
            'pl'=>'dobrymistrz.pl','nl'=>'werkbijons.eu'];
        if (!isset($domains[$country])) {
            if ($action!=='accounts') throw new InvalidArgumentException('Ez az ország még nem indult el.');
            return ['admins'=>[],'moderators'=>[],'permission_catalog'=>[],'staff_limits'=>['admin'=>5,'moderator'=>15],'messages'=>[]];
        }
        if ($country==='hu') {
            $config=require $this->root . '/admin-data/adriagroup-bridge/config.php';
            $source=new AdriaNativeSource($this->root,$config);
            return match($action) {
                'owner-overview','owner-verify-email','owner-review','platform-state','platform-save'=>$source->ownerOverview($country,$action,$payload),
                'accounts'=>$source->accounts($country),
                'save-account-email'=>$source->email($country,(string)($payload['role']??''),(string)($payload['id']??''),(string)($payload['email']??'')),
                'delete-account'=>$source->delete($country,(string)($payload['role']??''),(string)($payload['id']??''),(string)($payload['confirmation']??'')),
                'save-account'=>$source->saveAccount($country,$payload),
                'set-account-active'=>$source->setActive($country,$payload),
                'boss-message'=>$source->sendBoss($country,$payload),
                default=>throw new InvalidArgumentException('Ismeretlen fiókművelet.')
            };
        }
        $domain=$domains[$country];
        $body=json_encode(['country'=>$country,'action'=>$action,'payload'=>$payload,'timestamp'=>time(),'nonce'=>bin2hex(random_bytes(32))],JSON_THROW_ON_ERROR);
        $key=hash_hmac('sha256','ADRIA-BRIDGE:' . $domain,$this->key,true);
        $host='www.' . $domain;
        $context=stream_context_create(['http'=>['method'=>'POST','header'=>"Content-Type: application/json\r\nX-Adria-Signature: " . hash_hmac('sha256',$body,$key) . "\r\n",
            'content'=>$body,'timeout'=>($action==='platform-save'&&($payload['invoiceOperation']??'')==='send'?65:12),'ignore_errors'=>true,'follow_location'=>0],
            'ssl'=>['verify_peer'=>true,'verify_peer_name'=>true]]);
        // Full native copy + step audit exceeds the older account-list budget.
        // Keep a separate bounded budget; signature, TLS and country checks stay.
        $responseLimit=in_array($action,['platform-state','platform-save'],true)?10000000:1000000;
        $bytes=@file_get_contents('https://' . $host . '/services/adriagroup/bridge.php',false,$context,0,$responseLimit+1);
        if(is_string($bytes)&&strlen($bytes)>$responseLimit)throw new RuntimeException('Az ország hirdetésválasza túl nagy.');
        if ($bytes===false) throw new RuntimeException('Az ország fiókforrása nem érhető el.');
        $data=json_decode($bytes,true);
        if (is_array($data)&&empty($data['ok'])&&isset($data['error'])) throw new InvalidArgumentException($data['error']);
        if (!is_array($data) || empty($data['ok'])) throw new RuntimeException('Az ország fiókforrása nem érhető el vagy elutasította a műveletet.');
        return $data;
    }
    public function counter(string $country): array
    {
        $s=$this->settings($country,true);
        if (empty($s['imap_user']) || empty($s['imap_password'])) return ['count'=>null,'status'=>'Add meg és mentsd el a postafiók e-mail-címét és jelszavát.','checked_at'=>null];
        $result=AdriaMail::counter($s);
        return ['count'=>$result['count'],'status'=>preg_replace('/^[^\p{L}\p{N}]+/u','',$result['label']??$result['status']),'checked_at'=>$result['checked_at']];
    }
    public function campaignList(string $country): array
    {
        $rows=$this->store->read()['campaigns']??[];
        $out=[];
        foreach (array_reverse($rows,true) as $id=>$row) {
            if ($row['country']!==$country) continue;
            $out[]=['id'=>$id,'country'=>$country,'subject'=>$row['subject'],'status'=>$row['status'],'sent'=>$row['sent'],
                'failed'=>$row['failed'],'total'=>count($row['recipients'])];
            if (count($out)>=30) break;
        }
        return $out;
    }
    public function state(string $country): array
    {
        $error='';
        try { $people=$this->source($country); }
        catch (Throwable $e) { $people=['admins'=>[],'moderators'=>[]]; $error='Az ország fiókforrása nem érhető el. A postafiók-beállítások ettől függetlenül menthetők.'; }
        return $people+['country'=>$country,'source_error'=>$error,'settings'=>$this->settings($country),
            'settings_revision'=>$this->revision($country),'mail'=>['count'=>null,'status'=>'Az Ellenőrzés most gombbal kérhetsz valódi postafiókadatot.','checked_at'=>null],
            'campaigns'=>$this->campaignList($country)];
    }
}
