<?php
declare(strict_types=1);
// Attach to actual rendered HTML, not a PHP string containing a closing tag.
// Also covers the legacy PHP entry point, which can serve a different template.
ob_start(static function(string $html): string {
    /* HU_INSURANCE_COPY_VERSION */
    $html=preg_replace('~section-review\.js(?:\?[^"\'<>\s]*)?~','section-review.js?v=insurance-inclusive-1',$html);
    /* HU_JOB_AD_PLACEMENT_VERSIONS: never force an older cached controller. */
    foreach (['banner-studio-live','ad-slider-trial'] as $name) {
        $file=dirname(__DIR__).'/js/'.$name.'.js';
        if(!is_file($file))continue;
        $version=substr(hash_file('sha256',$file),0,12);
        $html=preg_replace('~'.preg_quote($name,'~').'\.js(?:\?[^"\'<>\s]*)?~',$name.'.js?v=hu-job-placement-'.$version,$html);
    }
    /* END_HU_JOB_AD_PLACEMENT_VERSIONS */
    $end=stripos($html,'</head>');
    if($end===false)return $html;
    if(!headers_sent())header('Cache-Control: no-cache, max-age=0, must-revalidate');
    if(str_contains($html,'/js/live-catalog-counts.js'))return $html;
    return substr_replace($html,'<script defer src="/js/live-catalog-counts.js?v=catalog-live-1"></script>'."\n",$end,0);
});
