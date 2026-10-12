<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/platform-ad-invoices.php';
$root=sys_get_temp_dir().'/platform-invoice-test-'.bin2hex(random_bytes(6));
foreach(['','/admin-data','/admin-data/adriagroup-nexus','/services','/services/adriagroup','/services/adriagroup/billing']as$part)mkdir($root.$part,0700);
file_put_contents($root.'/admin-data/adriagroup-nexus/owner.php','<?php return '.var_export(['encryption_key'=>base64_encode(random_bytes(32))],true).';');
// Transport stub exists only in this disposable directory. Never contacts SMTP.
file_put_contents($root.'/services/adriagroup/billing/actions.php',<<<'PHP'
<?php
class AdriaFileNexus {function __construct(...$args){} function settings(...$args){return [];}}
class AdriaInvoiceNotSent extends RuntimeException {}
function adr_invoice_sender($settings){
    if(!empty($GLOBALS['missingSender']))throw new InvalidArgumentException('SMTP not configured — QA fixture');
    return function($spec){
        if(!empty($GLOBALS['failBeforeEnvelope']))throw new AdriaInvoiceNotSent('QA-only simulated pre-envelope failure');
        $GLOBALS['captured'][]=$spec;
    };
}
PHP);
function verifyInvoice(bool $ok,string $why):void {if(!$ok)throw new RuntimeException($why);}
$pdf="%PDF-1.4\n% QA only, no legal invoice\n%%EOF\n";
$row=['id'=>'PADS-HU-C-116','status'=>'approved'];$input=['invoiceOperation'=>'upload','pdf'=>base64_encode($pdf),'customerEmail'=>'qa@example.invalid'];
$uploaded=platformInvoiceAction($root,'hu',$input,$row);verifyInvoice($uploaded['invoice']['status']==='ready','Upload not ready');
$download=platformInvoiceAction($root,'hu',['invoiceOperation'=>'download'],$row);verifyInvoice(base64_decode($download['pdf'])===$pdf,'Download changed PDF');
$GLOBALS['missingSender']=true;
try{platformInvoiceAction($root,'hu',['invoiceOperation'=>'send'],$row);throw new RuntimeException('Missing SMTP accepted');}catch(PlatformInvoiceNotSent $e){}
verifyInvoice(platformInvoiceMeta($root,$row['id'])['status']==='failed','Known no-send became uncertain/accepted');
$GLOBALS['missingSender']=false;
$sent=platformInvoiceAction($root,'hu',['invoiceOperation'=>'send'],$row);verifyInvoice($sent['invoice']['status']==='accepted','Stub sender acceptance not recorded');
platformInvoiceAction($root,'hu',['invoiceOperation'=>'send'],$row);
verifyInvoice(count($GLOBALS['captured'])===1,'Duplicate send');
$spec=$GLOBALS['captured'][0];verifyInvoice($spec['to']==='qa@example.invalid'&&$spec['cc']==='szamla@szakmester.hu','Recipient or agreed owner copy missing');
verifyInvoice(file_get_contents($spec['attachments'][0]['path'])===$pdf,'Attachment bytes changed');
try{platformInvoicePdf(base64_encode('invalid document'));throw new RuntimeException('Invalid PDF accepted');}catch(InvalidArgumentException $e){}
try{platformInvoiceCentralSend($root,'ro',['id'=>$row['id'],'pdf'=>base64_encode($pdf),'customerEmail'=>'qa@example.invalid']);throw new RuntimeException('Foreign invoice accepted');}catch(InvalidArgumentException $e){}
echo "Invoice: exact upload/download, invalid PDF rejection, two recipients + original attachment, retry after known no-send, idempotence and foreign-country rejection. No SMTP connection or email sent.\n";
