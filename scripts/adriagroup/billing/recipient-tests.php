<?php
declare(strict_types=1);
require_once __DIR__.'/bootstrap.php';
function checkRecipients(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
$primary='szamla@szakmester.hu';
$reflection=new ReflectionMethod(AdriaInvoiceEngine::class,'message');
$row=['company_name'=>'Árvíztűrő Mester Kft.','approved_at'=>'2026-01-01T00:00:00Z',
    'contract_end'=>'2027-01-01T00:00:00Z','contract_days'=>365,
    'tax_number'=>'TEST-TAX','business_registration_number'=>'TEST-REG',
    'billing_address'=>'Test fixture only','secondary_email'=>'secondary@example.invalid'];
foreach (['hu','ro','de','at','rs','hr','si','me','ba','mk','pl','nl'] as $country) {
    $message=$reflection->invoke(null,$country,$row);
    checkRecipients($message['to']===$primary,'Wrong country recipient');
    checkRecipients($message['subject']==='ADRIA GROUP BILLING - HIVATALOS REKLÁM SZÁMLA ADATOK - '.strtoupper($country).' - ÁRVÍZTŰRŐ MESTER KFT.','Agreed subject changed');
    $recipients=adr_invoice_recipients($message);
    checkRecipients($recipients===['to'=>$primary,'cc'=>['secondary@example.invalid']],'Customer secondary copy changed');
}
$originalInvoice=adr_invoice_recipients(['to'=>'customer@example.invalid','cc'=>'other-owner@example.invalid']);
checkRecipients($originalInvoice===['to'=>'customer@example.invalid','cc'=>[$primary,'other-owner@example.invalid']],'Original invoice must keep customer and mandatory accounting copy');
checkRecipients(adr_invoice_recipients(['to'=>$primary,'cc'=>strtoupper($primary)])['cc']===[],'Duplicate central recipient');
checkRecipients(adr_invoice_recipients(['to'=>'customer@example.invalid'])['cc']===[$primary],'Missing optional CC must not omit accounting');
foreach ([['to'=>"bad\r\nBcc: stolen@example.invalid"],['to'=>'customer@example.invalid','cc'=>[null]],['to'=>'customer@example.invalid','cc'=>'not-an-email']] as $bad) {
    try { adr_invoice_recipients($bad); throw new LogicException('Unsafe recipient accepted'); }
    catch (InvalidArgumentException) {}
}
echo "PASS: 12 country recipients and exact agreed subjects; mandatory accounting copy; original customer and optional copies preserved; deduplication and header-injection rejection. No SMTP or SQL calls.\n";
