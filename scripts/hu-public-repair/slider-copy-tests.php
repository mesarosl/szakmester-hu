<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-approved-copy.php';
$root=__DIR__.'/../../artifacts/szakmester/public/';
$config=json_decode(file_get_contents($root.'data/approved-site-copy.json'),true,64,JSON_THROW_ON_ERROR);
$entries=json_decode(file_get_contents($root.'data/home-hero-defaults.json'),true,64,JSON_THROW_ON_ERROR)['entries'];
$_SERVER['REQUEST_URI']='/';
$html=huApprovedCopyDocument('<html><head><title>Régi</title></head><body><main data-hu-initial-category><h1>Régi</h1><nav><a href="/mesterek-hirdetesei">Mesterek hirdetései</a></nav><form id="keep-form"></form></main></body></html>');
$checks=0;
function sliderCheck(bool $ok):void {global $checks;if(!$ok)throw new RuntimeException('Slider assertion '.($checks+1));$checks++;}
sliderCheck(preg_match_all('~<h1\b~',$html)===1);
sliderCheck(str_contains($html,'<h1>'.htmlspecialchars($entries[0]['introHeading'] ?? $entries[0]['heading'],ENT_QUOTES,'UTF-8').'</h1>'));
sliderCheck(str_contains($html,'<form id="keep-form">'));
sliderCheck(str_contains($html,'href="/szakember-hirdetesek"'));
$visible=preg_replace('~<script\b[^>]*>[\s\S]*?</script>~i','',$html);
foreach($entries as $entry) {
    sliderCheck(str_contains($visible,'<h2>'.htmlspecialchars($entry['heading'],ENT_QUOTES,'UTF-8').'</h2>'));
    sliderCheck(str_contains($visible,htmlspecialchars($entry['description'],ENT_QUOTES,'UTF-8')));
    sliderCheck(str_contains($visible,'alt="'.htmlspecialchars($entry['alt'],ENT_QUOTES,'UTF-8').'"'));
    sliderCheck(str_contains($visible,'href="'.htmlspecialchars($entry['href'],ENT_QUOTES,'UTF-8').'"'));
    sliderCheck(str_contains($visible,htmlspecialchars($entry['cta'],ENT_QUOTES,'UTF-8')));
}
foreach($config['pages']['home']['paragraphs'] as $text) sliderCheck(str_contains($visible,htmlspecialchars($text,ENT_QUOTES,'UTF-8')));
sliderCheck(strpos($visible,'data-hu-slider-initial')<strpos($visible,'<section data-hu-approved-copy'));
sliderCheck(str_contains($visible,'nem kerülnek át automatikusan'));
sliderCheck(!str_contains($visible,'nemzetközi munkaközvetítés'));
sliderCheck(!str_contains($visible,'href="https://www.mastrolavoro.it'));
echo "Homepage slider: $checks PHP checks passed (all five cards are server-rendered, original navigation/forms preserved).\n";
