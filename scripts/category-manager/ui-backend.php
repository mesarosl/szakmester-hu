<?php
declare(strict_types=1);
// CLI-only browser fixture: never deployed; never points at accounts or live storage.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/CategoryUpdateController.php';
$request=json_decode((string)stream_get_contents(STDIN),true,64,JSON_THROW_ON_ERROR);
$controller=new CategoryUpdateController('/tmp/category-manager-ui-fixture','szakmester.hu');
try {
    $response=isset($request['operation']) ? $controller->mutate($request)
        : $controller->snapshot((string)($request['catalogue'] ?? 'master'),(string)($request['locale'] ?? 'hu'));
    echo json_encode(['status'=>200,'data'=>$response],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
} catch (InvalidArgumentException $error) {
    echo json_encode(['status'=>400,'data'=>['ok'=>false,'error'=>$error->getMessage()]],JSON_UNESCAPED_UNICODE);
} catch (DomainException $error) {
    echo json_encode(['status'=>409,'data'=>['ok'=>false,'error'=>$error->getMessage()]],JSON_UNESCAPED_UNICODE);
}
