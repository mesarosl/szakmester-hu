<?php
declare(strict_types=1);
require_once __DIR__.'/hu-job-board-core.php';

/** Extension records are private; public documents contain only the computed end. */
function huJobPriorityEnd(array $row,array $extensions): int {
    $approved=strtotime((string)($row['approvedAt']??''));
    if(!$approved)return 0;
    $base=$approved+huJobPriorityHours($row)*3600;
    $saved=$extensions[(string)($row['id']??'')]??null;
    if($saved===null)return $base;
    if(!is_array($saved)||!is_string($saved['ownerId']??null)||!is_int($saved['endsAt']??null))
        throw new RuntimeException('A szakemberi időszak tárolt adata hibás; a hozzáférés nem oldható fel.');
    return $saved['ownerId']===($row['ownerAccountId']??null)?max($base,$saved['endsAt']):$base;
}

function huJobExtendPriority(array &$state,array $row,string $owner,int $hours,int $expected,string $key,int $now): array {
    if(($row['ownerAccountId']??null)!==$owner)throw new OutOfBoundsException('A saját hirdetés nem található.');
    if(($row['approved']??false)!==true||!empty($row['rejected'])||!empty($row['submissionPending'])
        ||in_array($row['status']??'',['pending','rejected','deleted','draft','completed'],true))
        throw new DomainException('Csak jóváhagyott, aktív munkahirdetés elsőbbsége hosszabbítható.');
    if(!in_array($hours,[24,48,72],true)||!preg_match('/^[a-f0-9]{32}$/D',$key))
        throw new InvalidArgumentException('24, 48 vagy 72 órás hosszabbítást válasszon.');
    $id=(string)$row['id'];$previous=$state['priorityExtensions'][$id]??null;
    if(is_array($previous)&&($previous['ownerId']??null)===$owner&&($previous['requestKey']??null)===$key)
        return ['ok'=>true,'priorityEndsAt'=>$previous['endsAt']];
    $end=huJobPriorityEnd($row,$state['priorityExtensions']??[]);
    if($end===0)throw new DomainException('A hirdetés jóváhagyási időpontja hiányzik.');
    if($expected!==$end)throw new LogicException('A szakemberi időszak időközben változott. Frissítse a listát.');
    $end=max($now,$end)+$hours*3600;
    $state['priorityExtensions'][$id]=['ownerId'=>$owner,'endsAt'=>$end,'hours'=>$hours,
        'requestKey'=>$key,'updatedAt'=>gmdate('c',$now)];
    return ['ok'=>true,'priorityEndsAt'=>$end];
}
