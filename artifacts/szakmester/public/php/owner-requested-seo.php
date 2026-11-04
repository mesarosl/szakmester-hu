<?php
declare(strict_types=1);
// Only the home/search SEO text changes; other pages retain their own metadata.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huOwnerHomeHead(string $html, array $home): string {
    $end=stripos($html,'</head>');
    if($end===false)return $html;
    $head=substr($html,0,$end);
    $parts=preg_split('~(<script\b[^>]*>.*?</script>)~is',$head,-1,PREG_SPLIT_DELIM_CAPTURE);
    $extra=[
        ['property','og:type','website'],['property','og:locale','hu_HU'],
        ['property','og:site_name','Szakmester.hu'],['property','og:description',$home['ogDescription']],
        ['name','twitter:card','summary_large_image'],['name','theme-color','#ffffff'],
    ];
    foreach($parts as &$part){
        if(preg_match('~^<script\b~i',$part))continue;
        foreach($extra as [$attribute,$name,$value])
            $part=preg_replace('~<meta\b(?=[^>]*\b'.$attribute.'=["\']'.preg_quote($name,'~').'["\'])[^>]*>~i','',$part);
    }
    unset($part);
    $head=implode('',$parts);
    foreach($extra as [$attribute,$name,$value])
        $head.='<meta '.$attribute.'="'.$name.'" content="'.htmlspecialchars($value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8').'">';
    // Preserve the existing site-navigation graph while consolidating duplicate Website blocks.
    preg_match_all('~<script\b[^>]*\btype=["\']application/ld\+json["\'][^>]*>(.*?)</script>~is',$head,$existingSchemas);
    $partsOfSite=[];
    foreach($existingSchemas[1] as $rawSchema){
        $schema=json_decode($rawSchema,true);
        if(is_array($schema)&&in_array('WebSite',(array)($schema['@type']??[]),true))
            foreach((array)($schema['hasPart']??[]) as $part)$partsOfSite[json_encode($part)]=$part;
    }
    if($partsOfSite)$home['website']['hasPart']=array_values($partsOfSite);
    $found=false;
    $replaceWebsite=static function(&$data)use(&$replaceWebsite,$home,&$found):bool{
        if(!is_array($data))return false;
        $types=(array)($data['@type']??[]);
        if(in_array('WebSite',$types,true)){
            $id=$data['@id']??null;
            $data=$home['website'];
            if($id!==null)$data['@id']=$id;
            $found=true;return true;
        }
        $changed=false;
        foreach($data as &$value)if(is_array($value))$changed=$replaceWebsite($value)||$changed;
        unset($value);return $changed;
    };
    $flags=JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT;
    $head=preg_replace_callback('~(<script\b[^>]*\btype=["\']application/ld\+json["\'][^>]*>)(.*?)(</script>)~is',
        static function($m)use($replaceWebsite,$flags,&$found){
            $data=json_decode($m[2],true);
            if($found&&is_array($data)&&in_array('WebSite',(array)($data['@type']??[]),true))return '';
            return $replaceWebsite($data)?$m[1].json_encode($data,$flags).$m[3]:$m[0];
        },$head);
    if(!$found)$head.='<script type="application/ld+json">'.json_encode($home['website'],$flags).'</script>';
    return $head.substr($html,$end);
}
$ownerSeoPath=rtrim(parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH)?:'/','/')?:'/';
$ownerSeoMaster='/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester';
if(in_array($ownerSeoPath,['/','/index.php',$ownerSeoMaster],true)){
    $catalog=json_decode((string)file_get_contents(dirname(__DIR__).'/data/categories.json'),true);
    if(is_array($catalog)){
        $exact=[];$aliases=[];
        $normalize=static function(string $name):string{
            return trim((string)preg_replace('/[^a-z0-9]+/','-',strtolower((string)iconv('UTF-8','ASCII//TRANSLIT//IGNORE',$name))),'-');
        };
        foreach($catalog as $row){
            if(!is_array($row)||($row['isActive']??true)===false||empty($row['slug'])||empty($row['name']))continue;
            foreach(array_unique([(string)$row['slug'],$normalize((string)$row['name'])]) as $key){
                $exact[$key][$row['slug']]=(string)$row['name'];
                $parts=explode('-',$key);
                while(count($parts)>1){array_pop($parts);$aliases[implode('-',$parts)][$row['slug']]=(string)$row['name'];}
            }
        }
        $names=[];
        foreach(array_unique(array_merge(array_keys($exact),array_keys($aliases))) as $key){
            $matches=$exact[$key]??$aliases[$key];
            if(count($matches)===1)$names[$key]=array_values($matches)[0];
        }
        $ownerSeoConfig=['masterPath'=>$ownerSeoMaster,'names'=>$names,
            'defaultTitle'=>'Szakemberkereső Magyarországon | Szakmester.hu',
            'defaultDescription'=>'Keressen szakembert szakma és település szerint Magyarországon. Böngésszen a villanyszerelők, burkolók, festők és más mesterek nyilvános hirdetései között.'];
        $ownerSeoConfig['home']=[
            'title'=>'Szakmester.hu – Szakemberek és szolgáltatások',
            'description'=>'Keressen szakembereket, mestereket és szolgáltatásokat Magyarországon a Szakmester.hu segítségével.',
            'ogDescription'=>'Találja meg a megfelelő szakembert Magyarországon.',
            'robots'=>'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
            'website'=>['@context'=>'https://schema.org','@type'=>'WebSite','name'=>'Szakmester.hu',
                'url'=>'https://www.szakmester.hu/','inLanguage'=>'hu-HU',
                'description'=>'Szakemberek és szolgáltatások keresése Magyarországon'],
        ];
        $raw=$_GET['kategoria']??$_GET['category']??null;
        $valid=$raw===null||(is_string($raw)&&isset($names[strtolower($raw)]));
        if($valid){
            $name=$raw===null?null:$names[strtolower($raw)];
            $ownerSeoConfig['title']=$name===null?$ownerSeoConfig['defaultTitle']:'Megbízható '.$name.' szakemberek | Szakmester.hu';
            $ownerSeoConfig['description']=$name===null?$ownerSeoConfig['defaultDescription']:'Böngésszen az ellenőrzött '.$name.' profilok és hirdetések között. Találja meg a legjobb mestert!';
            $ownerSeoHome=$raw===null&&in_array($ownerSeoPath,['/','/index.php'],true);
            if($ownerSeoHome){
                $ownerSeoConfig['title']=$ownerSeoConfig['home']['title'];
                $ownerSeoConfig['description']=$ownerSeoConfig['home']['description'];
            }
            $version=substr(hash_file('sha256',dirname(__DIR__).'/js/owner-requested-seo.js'),0,16);
            ob_start(static function(string $html)use($ownerSeoConfig,$version,$ownerSeoHome):string{
                if(http_response_code()>=400||stripos($html,'</head>')===false||!function_exists('huAuditHead'))return $html;
                $canonical='https://www.szakmester.hu/';
                if(preg_match('~<link\b[^>]*\brel=["\']canonical["\'][^>]*\bhref=["\']([^"\']+)~i',$html,$m))$canonical=html_entity_decode($m[1],ENT_QUOTES);
                $robots='index, follow';
                if(preg_match('~<meta\b[^>]*\bname=["\']robots["\'][^>]*\bcontent=["\']([^"\']+)~i',$html,$m))$robots=$m[1];
                if($ownerSeoHome){
                    $canonical='https://www.szakmester.hu/';
                    $robots=$ownerSeoConfig['home']['robots'];
                }
                $html=huAuditHead($html,['title'=>$ownerSeoConfig['title'],'description'=>$ownerSeoConfig['description'],
                    'canonical'=>$canonical,'robots'=>$robots]);
                if($ownerSeoHome)$html=huOwnerHomeHead($html,$ownerSeoConfig['home']);
                // Cache-bust the existing runtime so an old cached observer cannot undo this copy.
                $runtimeConfig=json_decode((string)file_get_contents(__DIR__.'/international-seo/site.json'),true);
                $runtimePath=$runtimeConfig['script']??'';
                if(is_string($runtimePath)&&preg_match('~^/js/[a-zA-Z0-9_.-]+\.js$~D',$runtimePath)
                    &&is_file(dirname(__DIR__).$runtimePath)){
                    $runtimeVersion=substr(hash_file('sha256',dirname(__DIR__).$runtimePath),0,16);
                    $html=str_replace('src="'.$runtimePath.'"','src="'.$runtimePath.'?owner-home='.$runtimeVersion.'"',$html);
                }
                $tags='<script type="application/json" id="owner-requested-seo">'.
                    json_encode($ownerSeoConfig,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).
                    '</script><script defer src="/js/owner-requested-seo.js?v='.$version.'"></script>';
                return str_ireplace('</head>',$tags.'</head>',$html);
            });
        }
    }
}
