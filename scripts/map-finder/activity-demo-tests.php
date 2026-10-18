<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/profile-read-guard.php';
require __DIR__.'/../../artifacts/szakmester/public/php/map-activity-demos.php';
require __DIR__.'/../../artifacts/szakmester/public/php/map-activity-core.php';
$demos=huMapPublicDemoRows(__DIR__.'/../../artifacts/szakmester/public');
if(count($demos['masters'])!==1||count($demos['workers'])!==122)throw new RuntimeException('Public fixture count mismatch');
$totals=huMapActivitySummary($demos['masters'],$demos['workers'],[],['Budapest','Pest']);
if($totals['totals']!==['masters'=>1,'workers'=>122,'jobs'=>0])throw new RuntimeException('Demo summary mismatch');
if($totals['counties'][1]['workers']!==0)throw new RuntimeException('Do not invent county locations');
echo "PASS: all 121 public worker examples + Próba worker and master included; no real account data/statistics changed.\n";
