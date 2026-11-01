<?php
declare(strict_types=1);
// Only the home/search SEO text changes; other pages retain their own metadata.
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
            'defaultTitle'=>'Szakmester.hu – Szakemberek és szakmai megbízások',
            'defaultDescription'=>'Találjon megbízható szakembert vagy munkát az ország egész területén.'];
        $raw=$_GET['kategoria']??$_GET['category']??null;
        $valid=$raw===null||(is_string($raw)&&isset($names[strtolower($raw)]));
        if($valid){
            $name=$raw===null?null:$names[strtolower($raw)];
            $ownerSeoConfig['title']=$name===null?$ownerSeoConfig['defaultTitle']:'Megbízható '.$name.' szakemberek | Szakmester.hu';
            $ownerSeoConfig['description']=$name===null?$ownerSeoConfig['defaultDescription']:'Böngésszen az ellenőrzött '.$name.' profilok és hirdetések között. Találja meg a legjobb mestert!';
            $version=substr(hash_file('sha256',dirname(__DIR__).'/js/owner-requested-seo.js'),0,16);
            ob_start(static function(string $html)use($ownerSeoConfig,$version):string{
                if(http_response_code()>=400||stripos($html,'</head>')===false||!function_exists('huAuditHead'))return $html;
                $canonical='https://www.szakmester.hu/';
                if(preg_match('~<link\b[^>]*\brel=["\']canonical["\'][^>]*\bhref=["\']([^"\']+)~i',$html,$m))$canonical=html_entity_decode($m[1],ENT_QUOTES);
                $robots='index, follow';
                if(preg_match('~<meta\b[^>]*\bname=["\']robots["\'][^>]*\bcontent=["\']([^"\']+)~i',$html,$m))$robots=$m[1];
                $html=huAuditHead($html,['title'=>$ownerSeoConfig['title'],'description'=>$ownerSeoConfig['description'],
                    'canonical'=>$canonical,'robots'=>$robots]);
                $tags='<script type="application/json" id="owner-requested-seo">'.
                    json_encode($ownerSeoConfig,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).
                    '</script><script defer src="/js/owner-requested-seo.js?v='.$version.'"></script>';
                return str_ireplace('</head>',$tags.'</head>',$html);
            });
        }
    }
}
