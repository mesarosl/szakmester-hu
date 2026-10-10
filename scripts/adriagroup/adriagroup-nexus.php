<?php
declare(strict_types=1);
define('ADRIAGROUP_PRIVATE_DIR', dirname(__DIR__) . '/admin-data/adriagroup-nexus');
require dirname(__DIR__) . '/services/adriagroup/module/'
    . (($_GET['view'] ?? '') === 'database' ? 'setup-controller.php' : 'file-controller.php');
