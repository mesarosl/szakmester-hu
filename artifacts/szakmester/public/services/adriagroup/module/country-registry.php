<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
trait AdriaCountryRegistry
{
    public function countries(): array
    {
        $all=[];
        foreach(AdriaNexus::COUNTRIES as $code=>[$brand,$label,$live])
            $all[$code]=['code'=>$code,'brand'=>$brand,'label'=>$label,'live'=>$live];
        foreach($this->store->read()['countries']??[] as $code=>$row)
            $all[$code]=array_replace($all[$code]??['code'=>$code,'live'=>false],$row);
        return array_values($all);
    }
    private function assertCountry(string $country): void
    {
        foreach($this->countries() as $row) if($row['code']===$country) return;
        throw new InvalidArgumentException('Ismeretlen ország.');
    }
    public function saveCountry(array $input): array
    {
        $row=[];
        foreach(['code','label'] as $field) {
            if(!is_string($input[$field]??null)||strlen($input[$field])>120||preg_match('/[\x00-\x1f]/',$input[$field])||trim($input[$field])==='')
                throw new InvalidArgumentException('Országkód, országnév és oldalnév szükséges.');
            $row[$field]=trim($input[$field]);
        }
        if(!preg_match('/^[a-z]{2}(?:-[a-z0-9]{2,8})?$/D',$row['code'])) throw new InvalidArgumentException('Az országkód két kisbetű, szükség esetén rövid régiókóddal (például pt vagy pt-az).');
        $brand=$input['brand']??'';
        if(!is_string($brand)||strlen($brand)>120||preg_match('/[\x00-\x1f]/',$brand)) throw new InvalidArgumentException('Érvénytelen oldalnév.');
        $row['brand']=trim($brand);
        if($row['brand']==='') {
            foreach($this->countries() as $existing) if($existing['code']===$row['code']) $row['brand']=$existing['brand'];
            if($row['brand']==='') $row['brand']=$row['label'];
        }
        $this->store->transaction(function(array &$s) use($row): void {
            if(!isset($s['countries'][$row['code']])&&count($s['countries']??[])>=100) throw new InvalidArgumentException('Az országnyilvántartás megtelt.');
            $s['countries'][$row['code']]=$row;
            $s['audit'][]=['event'=>'country_saved','country'=>$row['code'],'at'=>gmdate('c')];
            $s['audit']=array_slice($s['audit'],-2000);
        });
        return ['countries'=>$this->countries(),'country'=>$row['code']];
    }
    public function countryBrand(string $country): string
    {
        foreach($this->countries() as $row) if($row['code']===$country) return $row['brand'];
        throw new InvalidArgumentException('Ismeretlen ország.');
    }
    public function websites(string $country): array
    {
        $this->assertCountry($country);
        $out=[];
        foreach($this->store->read()['websites']??[] as $row) {
            if(($row['country']??'')!==$country) continue;
            $row['revision']=hash_hmac('sha256',json_encode($row,JSON_THROW_ON_ERROR),$this->key);
            $out[]=$row;
        }
        return $out;
    }
    private function websiteUrl(string $value): string
    {
        $value=trim($value);
        if(!preg_match('#^[a-z]+://#i',$value)) $value='https://'.$value;
        $p=parse_url($value);
        if(strlen($value)>512||!filter_var($value,FILTER_VALIDATE_URL)||($p['scheme']??'')!=='https'
            ||isset($p['user'],$p['pass'])||isset($p['user'])||isset($p['pass'])||isset($p['port'])||isset($p['query'])||isset($p['fragment'])
            ||!filter_var($p['host']??'',FILTER_VALIDATE_DOMAIN,FILTER_FLAG_HOSTNAME)
            ||!str_contains($p['host']??'','.')||filter_var($p['host'],FILTER_VALIDATE_IP)
            ||preg_match('/[\x00-\x20\x7f]/',$value)) throw new InvalidArgumentException('Teljes, nyilvános HTTPS-webcímet adj meg, belépési adat, port és lekérdezés nélkül.');
        return 'https://'.strtolower($p['host']).($p['path']??'/');
    }
    public function saveWebsite(string $country,array $input): array
    {
        $this->assertCountry($country);
        foreach(['name','url'] as $field) if(!is_string($input[$field]??null)) throw new InvalidArgumentException('Weboldalnév és webcím szükséges.');
        $name=trim($input['name']);
        if($name===''||strlen($name)>120||preg_match('/[\x00-\x1f]/',$name)) throw new InvalidArgumentException('Érvénytelen weboldalnév.');
        $url=$this->websiteUrl($input['url']);
        $admin=$input['admin_url']??'';
        if(!is_string($admin)) throw new InvalidArgumentException('Érvénytelen admincím.');
        if(trim($admin)!=='') {
            $admin=$this->websiteUrl($admin);
            $host=static fn($u)=>preg_replace('/^www\./','',strtolower(parse_url($u,PHP_URL_HOST)));
            if($host($admin)!==$host($url)) throw new InvalidArgumentException('Az admincím ugyanahhoz a weboldalhoz tartozzon.');
        } else $admin='';
        $id=$input['id']??'';
        if(!is_string($id)||($id!==''&&!preg_match('/^site_[a-f0-9]{32}$/D',$id))) throw new InvalidArgumentException('Érvénytelen weboldalazonosító.');
        $isNew=$id===''; if($isNew) $id='site_'.bin2hex(random_bytes(16));
        $this->store->transaction(function(array &$s) use($id,$isNew,$country,$name,$url,$admin,$input): void {
            $old=$s['websites'][$id]??null;
            if(!$isNew) {
                if(!$old||$old['country']!==$country) throw new InvalidArgumentException('A weboldal nem ehhez az országhoz tartozik.');
                $revision=hash_hmac('sha256',json_encode($old,JSON_THROW_ON_ERROR),$this->key);
                if(!is_string($input['revision']??null)||!hash_equals($revision,$input['revision'])) throw new InvalidArgumentException('A weboldal másik ablakban megváltozott. Töltsd újra, nem írtuk felül.');
            }
            if($isNew&&count($s['websites']??[])>=500) throw new InvalidArgumentException('A weboldalnyilvántartás megtelt.');
            foreach($s['websites']??[] as $otherId=>$other) if($otherId!==$id&&$other['country']===$country&&rtrim($other['url'],'/')===rtrim($url,'/'))
                throw new InvalidArgumentException('Ez a webcím ebben az országban már szerepel.');
            $s['websites'][$id]=['id'=>$id,'country'=>$country,'name'=>$name,'url'=>$url,'admin_url'=>$admin,'connected'=>$old['connected']??false];
            $s['audit'][]=['event'=>'website_saved','country'=>$country,'site'=>$id,'at'=>gmdate('c')];
            $s['audit']=array_slice($s['audit'],-2000);
        });
        return ['country'=>$country,'websites'=>$this->websites($country)];
    }
}
