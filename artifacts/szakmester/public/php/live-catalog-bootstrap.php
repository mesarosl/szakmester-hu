<?php
declare(strict_types=1);
// Attach to actual rendered HTML, not a PHP string containing a closing tag.
// Also covers the legacy PHP entry point, which can serve a different template.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
ob_start(static function(string $html): string {
    /* HU_INSURANCE_COPY_VERSION */
    $html=preg_replace('~section-review\.js(?:\?[^"\'<>\s]*)?~','section-review.js?v=9bc0e4b24320',$html);
    /* HU_JOB_AD_PLACEMENT_VERSIONS: never force an older cached controller. */
    foreach (['banner-studio-live','ad-slider-trial'] as $name) {
        $file=dirname(__DIR__).'/js/'.$name.'.js';
        if(!is_file($file))continue;
        $version=substr(hash_file('sha256',$file),0,12);
        $html=preg_replace('~'.preg_quote($name,'~').'\.js(?:\?[^"\'<>\s]*)?~',$name.'.js?v=hu-job-placement-'.$version,$html);
    }
    /* END_HU_JOB_AD_PLACEMENT_VERSIONS */
    /* HU_UNIFIED_SEARCH_STYLE_VERSION */
    $resultsStyle=dirname(__DIR__).'/css/hu-public-repair.css';
    if(is_file($resultsStyle)){
        $html=preg_replace('~hu-public-repair\.css(?:\?[^"\'<>\s]*)?~',
            'hu-public-repair.css?v='.substr(hash_file('sha256',$resultsStyle),0,16),$html);
    }
    /* END_HU_UNIFIED_SEARCH_STYLE_VERSION */
    /* HU_MASTER_SEARCH_ASSET_VERSION */
    $searchAsset=dirname(__DIR__).'/js/hu-public-repair.js';
    if(is_file($searchAsset)){
        $searchHash=hash_file('sha256',$searchAsset);
        if(is_string($searchHash)){
            $html=preg_replace('~hu-public-repair\.js(?:\?[^"\'<>\s]*)?~','hu-public-repair.js?v='.substr($searchHash,0,16),$html);
        }
    }
    /* END_HU_MASTER_SEARCH_ASSET_VERSION */
    /* HU_CARD_DETAILS_CACHE */
    $html=preg_replace('~ad-card-presentation\.js(?:\?[^"\'<>\s]*)?~','ad-card-presentation.js?v=detail-recommendations-20261115',$html);
    /* END_HU_CARD_DETAILS_CACHE */
    $end=stripos($html,'</head>');
    if($end===false)return $html;
    if(!headers_sent())header('Cache-Control: no-cache, max-age=0, must-revalidate');
    if(str_contains($html,'/js/live-catalog-counts.js'))return $html;
    return substr_replace($html,'<script defer src="/js/live-catalog-counts.js?v=catalog-live-1"></script>'."\n",$end,0);
});
