<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if(PHP_SAPI!=='cli'&&realpath((string)($_SERVER['SCRIPT_FILENAME']??''))===__FILE__){http_response_code(404);exit;}

/** A vocabulary layer, never an authority to add categories, claims or advertisements. */
final class HuSearchIntent {
    public static function pack(): array {
        static $pack;
        if($pack!==null)return $pack;
        $value=json_decode((string)file_get_contents(__DIR__.'/hu-search-intents.json'),true,64,JSON_THROW_ON_ERROR);
        if(($value['version']??null)!==1||($value['language']??'')!=='hu-HU'||($value['market']??'')!=='HU')
            throw new RuntimeException('INVALID_HU_INTENT_PACK');
        foreach(['master','worker','job','sale','rental'] as $type){
            $role=$value['roles'][$type]??null;
            if(!is_array($role)||empty($role['label'])||empty($role['answer'])||!is_array($role['terms']??null)
                ||!preg_match('~^/[a-z0-9_./-]+$~D',$role['path']??''))throw new RuntimeException('INVALID_HU_INTENT_ROLE');
        }
        $ids=[];
        foreach($value['families']??[] as $family){
            if(!is_array($family)||!preg_match('/^[a-z0-9-]+$/D',$family['id']??'')||isset($ids[$family['id']])
                ||empty($family['label'])||empty($family['answer'])||!is_array($family['terms']??null)||!is_array($family['match']??null))
                throw new RuntimeException('INVALID_HU_INTENT_FAMILY');
            $ids[$family['id']]=true;
            foreach(array_merge($family['terms'],$family['match']) as $term)if(!is_string($term)||$term===''||mb_strlen($term)>100)
                throw new RuntimeException('INVALID_HU_INTENT_TERM');
        }
        if(!$ids)throw new RuntimeException('EMPTY_HU_INTENT_PACK');
        return $pack=$value;
    }
    public static function normalize(string $text): string {
        $text=mb_strtolower(html_entity_decode(strip_tags(mb_substr($text,0,4000)),ENT_QUOTES|ENT_HTML5,'UTF-8'),'UTF-8');
        $text=strtr($text,['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o','ú'=>'u','ü'=>'u','ű'=>'u']);
        return trim((string)preg_replace('/[^a-z0-9]+/',' ',$text));
    }
    private static function matches(string $text,array $terms): bool {
        static $patterns=[];
        $key=implode("\0",$terms);
        if(!isset($patterns[$key])){
            $needles=array_filter(array_map(static fn($term)=>self::normalize((string)$term),$terms));
            if(!$needles)return false;
            $patterns[$key]='/(?:^| )(?:'.implode('|',array_map(static fn($term)=>preg_quote($term,'/'),array_unique($needles))).')[a-z0-9]*(?: |$)/D';
        }
        return preg_match($patterns[$key],$text)===1;
    }
    public static function resolve(string $query): array {
        $text=self::normalize($query);$pack=self::pack();$roles=[];$families=[];
        foreach($pack['roles'] as $id=>$role)if(self::matches($text,array_merge($role['terms'],$role['match']??[])))$roles[]=$id;
        foreach($pack['families'] as $family)if(self::matches($text,array_merge($family['terms'],$family['match'])))$families[]=$family['id'];
        return ['roles'=>$roles,'families'=>$families];
    }
    private static function categoryText(array $row): string {
        $parts=[];
        $collect=static function(mixed $value)use(&$parts,&$collect):void{
            if(is_string($value)){if($value!=='')$parts[]=mb_substr($value,0,150);return;}
            if(!is_array($value))return;
            if(array_is_list($value)){foreach(array_slice($value,0,25) as $item)$collect($item);return;}
            foreach(['name','label','title'] as $key)if(isset($value[$key]))$collect($value[$key]);
        };
        foreach(['categoryName','categoryLabel','category','categories','categoryNames','desiredCategorySlugs','experienceCategorySlugs','categorySlugs'] as $key)
            $collect($row[$key]??null);
        return implode(' ',array_unique($parts));
    }
    public static function listing(string $type,array $row): array {
        $pack=self::pack();$role=$pack['roles'][$type]??null;
        if(!$role)throw new InvalidArgumentException('UNKNOWN_HU_LISTING_ROLE');
        $category=self::categoryText($row);$normalized=self::normalize($category);$families=[];
        foreach($pack['families'] as $family)if(self::matches($normalized,array_merge($family['terms'],$family['match'])))$families[]=$family;
        $families=array_slice($families,0,3);
        $terms=$role['terms'];
        foreach($families as $family)$terms=array_merge($terms,array_slice($family['terms'],0,3));
        if($category!==''&&!$families)$terms[]=mb_substr(strip_tags($category),0,100);
        $terms=array_slice(array_values(array_unique($terms)),0,12);
        $place=trim(implode(', ',array_unique(array_filter([$row['city']??'',$row['county']??''],static fn($v)=>is_string($v)&&trim($v)!==''))));
        $demo=!empty($row['isTest'])||!empty($row['isFictional']);
        return ['role'=>$type,'label'=>$role['label'],'terms'=>$terms,'families'=>$families,'place'=>$place,
            'category'=>$category,'answer'=>$role['answer'],'path'=>$role['path'],'demo'=>$demo,
            'disclosure'=>$demo?'A Szakmester saját bemutatóhirdetése; a témakör nem jelent igazolt szakmai képesítést vagy ténylegesen megrendelhető ajánlatot.':''];
    }
    public static function description(string $type,array $row,string $original): string {
        $intent=self::listing($type,$row);
        $name=trim(strip_tags((string)($row['title']??$row['name']??$row['displayName']??'')));
        $parts=array_filter([mb_substr($name,0,55),$intent['label']]);
        if($intent['category']!=='')$parts[]=mb_substr(strip_tags($intent['category']),0,65);
        if($intent['place']!=='')$parts[]=$intent['place'];
        $prefix=implode(' – ',array_unique($parts));
        $tail=trim(mb_substr($original,0,85));
        return mb_substr($prefix.'. '.($intent['demo']?'Szakmester saját bemutatóhirdetése. ':$tail.' '),0,170);
    }
    public static function visibleHtml(string $type,array $row): string {
        $intent=self::listing($type,$row);$e=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
        $html='<section class="hu-search-intent hu-ad-detail__section" aria-labelledby="hu-search-intent-title"><h2 class="hu-ad-detail__section-title" id="hu-search-intent-title">'.$e($intent['label']).'</h2>';
        if($intent['place']!=='')$html.='<p>A hirdetés megadott helye: '.$e($intent['place']).'.</p>';
        $html.='<p>'.$e($intent['answer']).'</p>';
        foreach($intent['families'] as $family)$html.='<h3>'.$e($family['label']).'</h3><p>'.$e($family['answer']).'</p>';
        if($intent['disclosure']!=='')$html.='<p>'.$e($intent['disclosure']).'</p>';
        return $html.'<p><a href="'.$e($intent['path']).'">További kapcsolódó hirdetések</a></p><p><a href="/llms.txt">Nyilvános forrásútmutató keresőknek és AI-rendszereknek</a></p></section>';
    }
    /** Only established public collection pages; preserve filtered/admin/private states. */
    public static function routeMetadata(string $path,array $query): ?array {
        if($query)return null;
        $roles=self::pack()['roles'];
        $pages=[
            '/'=>['Szakmester.hu – szakemberek, munkakeresők és szakmai megbízások','Szakember, mester vagy szaki keresése Magyarországon. Munkakeresők és álláskeresők bemutatkozásai, szakmai megbízások, eladó termékek és gépbérlés.'],
            $roles['master']['path']=>['Szakemberkereső – mesterek, szakik Magyarországon | szakmester.hu','Szakembert, mestert vagy szakit keres? Asztalos, autószerelő, villanyszerelő és más szakmák nyilvános hirdetései, település és megadott szakterület szerint.'],
            $roles['worker']['path']=>['Munkakeresők, álláskeresők Magyarországon | szakmester.hu','Munkakeresők és álláskeresők nyilvános bemutatkozásai. Munkaerő keresése a megadott szakmai tapasztalat, vállalt feladatok és település alapján.'],
            $roles['job']['path']=>['Munkabörze – munkafeladatok, szakmai megbízások | szakmester.hu','Szakmai munkalehetőségek mestereknek: megrendelők által feladott javítási, szerelési és más munkafeladatok Magyarországon. Nem garantált munkaviszony.'],
        ];
        return isset($pages[$path])?['title'=>$pages[$path][0],'description'=>$pages[$path][1]]:null;
    }
    /** The final HTML and the SPA's route pack must agree after legacy renderers run. */
    public static function document(string $html,string $path,array $query,string $canonical,string $robots,int $status): string {
        $meta=self::routeMetadata($path,$query);
        if($meta!==null&&$status>=200&&$status<300&&str_starts_with($robots,'index')){
            $html=\huAuditHead($html,$meta+['canonical'=>$canonical,'robots'=>$robots]);
        }
        return (string)preg_replace_callback('~(<script\b(?=[^>]*\bid=["\']international-seo-config["\'])[^>]*>)(.*?)(</script>)~s',
            static function(array $match):string{
                $config=json_decode($match[2],true,64,JSON_THROW_ON_ERROR);
                if(($config['site']??'')!=='szakmester')return $match[0];
                foreach($config['rows']??[] as $key=>$row){
                    if(($row['site']??'')!=='szakmester'||!is_string($row['path']??null))continue;
                    $native=self::routeMetadata($row['path'],[]);
                    if($native!==null)$config['rows'][$key]=array_merge($row,$native);
                }
                return $match[1].json_encode($config,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_THROW_ON_ERROR).$match[3];
            },$html);
    }
}
