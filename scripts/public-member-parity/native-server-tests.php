<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/fachmeister/public/php/country-public-listings.php';
$native=cpl_project_listing(['id'=>1,'displayName'=>'Nyilvános teszt','approved'=>true,'publicSearchConsent'=>true,
    'countryCode'=>'RO','categorySlugs'=>['villanyszerelo'],'experienceCategorySlugs'=>['asztalos'],
    'approvedAt'=>'2026-10-12T10:00:00Z','bio'=>'Privát piszkozat','publicBio'=>'Jóváhagyott bemutatkozás.'],'workers');
if($native['desiredCategorySlugs']!==['villanyszerelo']
    || $native['experienceCategorySlugs']!==['asztalos']
    || $native['bio']!=='Jóváhagyott bemutatkozás.'
    || !isset($native['approvedAt']))throw new RuntimeException('Native public projection assertions failed.');
echo "PASS: 4 native public projection assertions\n";
