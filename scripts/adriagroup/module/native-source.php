<?php
declare(strict_types=1);
require_once __DIR__ . '/file-store.php';
require_once __DIR__ . '/team.php';

/** Country-local source. Passwords, tokens and hashes NEVER enter its public DTO. */
final class AdriaNativeSource
{
    use AdriaTeam;
    private AdriaFileStore $store;
    public function __construct(private string $root, private array $configuration)
    {
        $key = base64_decode($configuration['key'] ?? '',true);
        if ($key === false) throw new RuntimeException('Hiányzó országkapcsolat.');
        $this->store = new AdriaFileStore($root . '/admin-data/adriagroup-bridge',$key,'access');
    }
    private function country(string $country): void
    {
        if (!in_array($country,$this->configuration['countries'] ?? [],true)) throw new InvalidArgumentException('Tiltott ország.');
    }
    public function ownerOverview(string $country,string $action,array $payload): array
    {
        $this->country($country);
        if(in_array($action,['platform-state','platform-save'],true)){
            require_once $this->root.'/php/platform-category-ads-core.php';
            return $action==='platform-state'?platformAdState($this->root,$country):platformAdSave($this->root,$country,$payload,'Nexus-főadmin');
        }
        require_once $this->root.'/php/owner-country-overview.php';
        return match($action) {
            'owner-overview'=>ownerCountryOverview($this->root,$country,(int)($payload['days']??30)),
            'owner-verify-email'=>ownerVerifyEmail($country,$payload,'Nexus-főadmin'),
            'owner-review'=>ownerCountryReview($this->root,$country,$payload,'Nexus-főadmin'),
            default=>throw new InvalidArgumentException('Ismeretlen tulajdonosi művelet.')
        };
    }
    private function directory(string $country): string
    {
        return $this->root . '/admin-data' . (!empty($this->configuration['regional']) ? '-' . $country : '');
    }
    private function rows(string $country): array
    {
        $path = $this->directory($country) . '/moderators.json';
        if (!is_file($path)) return [];
        if (is_link($path) || filesize($path) > 4000000) throw new RuntimeException('Érvénytelen moderátorforrás.');
        $rows = json_decode(file_get_contents($path),true,64,JSON_THROW_ON_ERROR);
        if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('Érvénytelen moderátorforrás.');
        return $rows;
    }
    private static function id(array $row): string
    {
        return 'm-' . hash('sha256',(string)($row['username'] ?? '') . "\0" . (string)($row['id'] ?? ''));
    }
    private function primaryExists(string $country): bool
    {
        $path = $this->directory($country) . '/admin-credentials.php';
        if (is_file($path) && !is_link($path)) {
            $c = require $path;
            return is_array($c) && !empty(password_get_info($c['passwordHash'] ?? '')['algo']);
        }
        $index = $this->root . '/admin/index.php';
        if (!is_file($index)) return false;
        $code = file_get_contents($index);
        $name = strtoupper($country) . '_ADMIN_PASSWORD';
        // Literal definitions are checked only for existence; never evaluated or copied.
        return preg_match('/define\s*\(\s*[\'"]' . preg_quote($name,'/') . '[\'"]\s*,\s*([\'"])(.*?)\1\s*\)/s',$code,$m) === 1 && $m[2] !== '';
    }
    public function accounts(string $country): array
    {
        $this->country($country);
        $state = $this->store->read();
        return $this->accountSnapshot($country,$state)+['permission_catalog'=>$this->permissions(),
            'staff_limits'=>['admin'=>5,'moderator'=>15],'messages'=>array_slice(array_reverse($state['messages'][$country]??[]),0,50)];
    }
    private function accountSnapshot(string $country,array $state): array
    {
        $admins = [];
        if ($this->primaryExists($country) && empty($state['disabled'][$country]['admin']['primary'])) {
            $email = $state['emails'][$country]['admin']['primary'] ?? '';
            $admins[] = $this->dto(['id'=>'primary','role'=>'admin','managed'=>false,'email'=>$email,'name'=>'Főadmin','login_name'=>'Főadmin',
                'confirmation'=>$email !== '' ? $email : 'Főadmin','country_code'=>$country,'active'=>true,'permissions'=>['all']],$country,$state);
        }
        $moderators = [];
        foreach ($this->rows($country) as $row) {
            $id = self::id($row); $username = (string)($row['username'] ?? '');
            if ($username === '' || !empty($state['disabled'][$country]['moderator'][$username])) continue;
            $email = $state['emails'][$country]['moderator'][$id] ?? ($row['email'] ?? '');
            if (!filter_var($email,FILTER_VALIDATE_EMAIL)) $email = filter_var($username,FILTER_VALIDATE_EMAIL) ? $username : '';
            $moderators[] = $this->dto(['id'=>$id,'role'=>'moderator','managed'=>false,'email'=>$email,'login_name'=>$username,'confirmation'=>$email !== '' ? $email : $username,
                'name'=>(string)($row['name'] ?? $username),'country_code'=>$country,'active'=>!empty($row['active']),
                'permissions'=>$row['permissions'] ?? []],$country,$state);
        }
        foreach($state['staff'][$country]??[] as $row) if(empty($row['deleted']))
            $moderators[]=$this->dto($row,$country,$state);
        $all=array_merge($admins,$moderators);
        $admins=array_values(array_filter($all,fn(array $r):bool=>$r['role']==='admin'));
        $moderators=array_values(array_filter($all,fn(array $r):bool=>$r['role']==='moderator'));
        return ['admins'=>$admins,'moderators'=>$moderators];
    }
    public function email(string $country,string $role,string $id,string $email): array
    {
        $this->country($country);
        if (!filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($email)>254) throw new InvalidArgumentException('Érvénytelen e-mail-cím.');
        $this->mutate($country,$role,$id,function(array &$state,array $row) use($country,$role,$id,$email): void {
            $state['emails'][$country][$role][$id] = strtolower(trim($email));
            $state['profiles'][$country][$id]['email']=strtolower(trim($email));
            if(!empty($row['managed'])) $state['staff'][$country][$id]['email']=strtolower(trim($email));
        });
        return $this->accounts($country);
    }
    private function mutate(string $country,string $role,string $id,callable $callback): void
    {
        if (!in_array($role,['admin','moderator'],true)) throw new InvalidArgumentException('Ismeretlen szerepkör.');
        $accounts = $this->accounts($country);
        $found = null;
        foreach ($accounts[$role === 'admin' ? 'admins' : 'moderators'] as $row) if ($row['id'] === $id) $found = $row;
        if (!$found) throw new InvalidArgumentException('A fiók nem található ebben az országban.');
        $this->store->transaction(function(array &$state) use($country,$role,$id,$found,$callback): void {
            $nativeRole=$id==='primary'?'admin':'moderator';
            $key = $id === 'primary' ? 'primary' : $found['login_name'];
            if (empty($found['managed'])&&!empty($state['disabled'][$country][$nativeRole][$key])) throw new InvalidArgumentException('A fiók már törölt.');
            $callback($state,$found);
            $state['audit'][] = ['event'=>'account_updated','country'=>$country,'role'=>$role,'id'=>$id,'at'=>gmdate('c')];
            $state['audit'] = array_slice($state['audit'],-2000);
        });
    }
    public function delete(string $country,string $role,string $id,string $confirmation): array
    {
        $this->country($country);
        $this->mutate($country,$role,$id,function(array &$state,array $row) use($country,$role,$id,$confirmation): void {
            if (!hash_equals($row['confirmation'],$confirmation)) throw new InvalidArgumentException('A törlési megerősítés nem egyezik.');
            if(!empty($row['managed'])) $state['staff'][$country][$id]=['id'=>$id,'deleted'=>true];
            else {
                $nativeRole=$id==='primary'?'admin':'moderator';
                $key = $id==='primary' ? 'primary' : $row['login_name'];
                $state['disabled'][$country][$nativeRole][$key] = true;
            }
            unset($state['profiles'][$country][$id],$state['sessions'][$country][$id]);
            unset($state['emails'][$country][$role][$id]);
        });
        return $this->accounts($country);
    }
    public function allowed(string $country,string $role,string $username): bool
    {
        $this->country($country);
        $state = $this->store->read();
        return empty($state['disabled'][$country][$role][$role === 'admin' ? 'primary' : $username]);
    }
}
