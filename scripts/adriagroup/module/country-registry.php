<?php
declare(strict_types=1);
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
        foreach(['code','label','brand'] as $field) {
            if(!is_string($input[$field]??null)||strlen($input[$field])>120||preg_match('/[\x00-\x1f]/',$input[$field])||trim($input[$field])==='')
                throw new InvalidArgumentException('Országkód, országnév és oldalnév szükséges.');
            $row[$field]=trim($input[$field]);
        }
        if(!preg_match('/^[a-z]{2}(?:-[a-z0-9]{2,8})?$/D',$row['code'])) throw new InvalidArgumentException('Az országkód két kisbetű, szükség esetén rövid régiókóddal (például pt vagy pt-az).');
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
}
