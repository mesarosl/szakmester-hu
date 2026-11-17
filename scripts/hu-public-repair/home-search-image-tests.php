<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-approved-copy.php';
function imageCheck(bool $ok,string $message):void{if(!$ok)throw new RuntimeException($message);}
$source='<html><head><title>Eredeti cím</title><link rel="icon" href="/favicon.svg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
 .'<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage","@id":"https://www.szakmester.hu/#webpage","url":"https://www.szakmester.hu/","name":"Megőrzött név","description":"Megőrzött szöveg"},{"@type":"Organization","name":"Szakmester.hu","logo":"https://www.szakmester.hu/favicon.svg","contactPoint":{"@type":"ContactPoint","contactType":"customer service"}}]}</script>'
 .'</head><body><main><h1>Főoldal</h1><form id="keep"><input value="Mentett"></form></main><footer>Megőrzött lábléc</footer></body></html>';
$_SERVER['REQUEST_URI']='/';http_response_code(200);$html=huApprovedCopyDocument($source);
$url='https://www.szakmester.hu/images/szakmester-hu-fooldal-keresesi-elonezet.webp';
imageCheck(str_contains($html,'property="og:image" content="'.$url.'"'),'Homepage OG uses current website image');
imageCheck(str_contains($html,'name="twitter:image" content="'.$url.'"'),'Twitter matches');
imageCheck(str_contains($html,'"primaryImageOfPage":{"@type":"ImageObject"'),'Preferred Google image is explicit');
imageCheck(str_contains($html,'"contentUrl":"'.$url.'"'),'Structured data matches preferred image');
imageCheck(str_contains($html,'"name":"Megőrzött név","description":"Megőrzött szöveg"'),'Existing WebPage fields stay unchanged');
imageCheck(str_contains($html,'"contactType":"customer service"'),'Existing organization contacts remain');
imageCheck(str_contains($html,'"logo":"https://www.szakmester.hu/images/category-scenes/szakmester-magyarorszag-logo.webp"'),'Organization uses the actual brand logo');
imageCheck(str_contains($html,'rel="icon" href="/favicon.svg"'),'Favicon itself is preserved');
imageCheck(str_contains($html,'property="og:image:width" content="1440"')&&!str_contains($html,'content="1200"'),'Image dimensions are accurate, not duplicated');
imageCheck(str_contains($html,'id="keep"')&&str_contains($html,'Megőrzött lábléc'),'Visible form and footer are preserved');
imageCheck(huApprovedCopyDocument($html)===$html,'Idempotent output');
$_SERVER['REQUEST_URI']='/rolunk';$other=huApprovedCopyDocument($source);
imageCheck(!str_contains($other,'"primaryImageOfPage"'),'Other pages keep their image selection');
$_SERVER['REQUEST_URI']='/szakember-hirdetesek';$other=huApprovedCopyDocument($source);
imageCheck(!str_contains($other,'"primaryImageOfPage"'),'Advertisement overview is not changed');
echo "PASS homepage image, actual organization logo, preserved favicon/content, accurate dimensions, non-home isolation\n";
