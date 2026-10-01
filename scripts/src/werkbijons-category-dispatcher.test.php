<?php
declare(strict_types=1);

define('WBO_CATEGORY_DISPATCHER_TEST_LIBRARY', true);
require dirname(__DIR__, 2) . '/artifacts/werkbijons/public/categorieen/index.php';

function assert_same($expected, $actual, $message)
{
    if ($expected !== $actual) {
        fwrite(STDERR, "FAIL: " . $message . "\n");
        exit(1);
    }
}

function route_path($segments)
{
    return '/categorieen/' . implode('/', array_map('rawurlencode', $segments)) . '/';
}

$catalogPath = dirname(__DIR__, 2) . '/artifacts/werkbijons/src/data/category-catalog.nl.json';
$catalogJson = file_get_contents($catalogPath);
if (!is_string($catalogJson)) {
    fwrite(STDERR, "FAIL: category catalogue could not be read\n");
    exit(1);
}
$catalog = json_decode($catalogJson, true);
if (!is_array($catalog) || !isset($catalog['parents'], $catalog['children'])) {
    fwrite(STDERR, "FAIL: category catalogue has an invalid test schema\n");
    exit(1);
}

$parents = $catalog['parents'];
$children = $catalog['children'];
$sourceSlugCount = 0;
$declaredAliasCount = 0;

foreach ($parents as $parent) {
    $match = wbo_unique_match($parents, $parent['urlSlug'], 'urlSlug');
    assert_same((string) $parent['id'], wbo_string_field($match, 'id'), 'parent canonical slug');

    $aliases = array_merge(
        array(isset($parent['sourceSlug']) ? $parent['sourceSlug'] : null),
        isset($parent['sourceAliases']) && is_array($parent['sourceAliases']) ? $parent['sourceAliases'] : array(),
        isset($parent['routeAliases']) && is_array($parent['routeAliases']) ? $parent['routeAliases'] : array(),
    );
    foreach ($aliases as $index => $alias) {
        if ($index === 0) {
            $sourceSlugCount++;
        } else {
            $declaredAliasCount++;
        }
        $match = wbo_unique_match($parents, $alias, 'urlSlug');
        assert_same((string) $parent['id'], wbo_string_field($match, 'id'), 'parent alias ' . (string) $alias);
    }
}

foreach ($children as $child) {
    $parentId = (string) $child['parentId'];
    $scopedChildren = array_values(array_filter($children, function ($record) use ($parentId) {
        return (string) $record['parentId'] === $parentId;
    }));
    $match = wbo_unique_match($scopedChildren, $child['urlSlug'], 'urlSlug');
    assert_same((string) $child['id'], wbo_string_field($match, 'id'), 'child canonical slug within its parent');

    $aliases = array_merge(
        array(isset($child['sourceSlug']) ? $child['sourceSlug'] : null),
        isset($child['sourceAliases']) && is_array($child['sourceAliases']) ? $child['sourceAliases'] : array(),
        isset($child['routeAliases']) && is_array($child['routeAliases']) ? $child['routeAliases'] : array(),
    );
    foreach ($aliases as $index => $alias) {
        if ($index === 0) {
            $sourceSlugCount++;
        } else {
            $declaredAliasCount++;
        }
        $match = wbo_unique_match($scopedChildren, $alias, 'urlSlug');
        assert_same((string) $child['id'], wbo_string_field($match, 'id'), 'child alias within its parent ' . (string) $alias);
    }
}

assert_same(260, $sourceSlugCount, 'all sourceSlug values are routeable');
assert_same(16, $declaredAliasCount, 'all declared sourceAliases and routeAliases are routeable');

$canonicalWins = array(
    array('id' => 'canonical', 'urlSlug' => 'canonical-path', 'sourceSlug' => 'original-path'),
    array('id' => 'alias', 'urlSlug' => 'other-path', 'sourceSlug' => 'canonical-path'),
);
assert_same(
    'canonical',
    wbo_string_field(wbo_unique_match($canonicalWins, 'canonical-path', 'urlSlug'), 'id'),
    'canonical slug takes precedence over another record alias',
);
$duplicateCanonical = array(
    array('id' => 'same-id', 'urlSlug' => 'duplicate-canonical', 'sourceSlug' => 'old-one'),
    array('id' => 'same-id', 'urlSlug' => 'duplicate-canonical', 'sourceSlug' => 'old-two'),
);
assert_same(null, wbo_unique_match($duplicateCanonical, 'duplicate-canonical', 'urlSlug'), 'duplicate canonical records are ambiguous');

$ambiguous = array(
    array('id' => 'first', 'urlSlug' => 'first', 'sourceSlug' => 'old-first', 'routeAliases' => array('shared-alias')),
    array('id' => 'second', 'urlSlug' => 'second', 'sourceSlug' => 'old-second', 'sourceAliases' => array('shared-alias')),
);
assert_same(null, wbo_unique_match($ambiguous, 'shared-alias', 'urlSlug'), 'ambiguous aliases are rejected');

$scopedChildren = array(
    array('id' => 'child-one', 'parentId' => 'parent-one', 'urlSlug' => 'child-one', 'sourceSlug' => 'old-child-one', 'routeAliases' => array('shared-child-alias')),
    array('id' => 'child-two', 'parentId' => 'parent-two', 'urlSlug' => 'child-two', 'sourceSlug' => 'old-child-two', 'routeAliases' => array('shared-child-alias')),
);
$parentOneChildren = array_values(array_filter($scopedChildren, function ($record) {
    return $record['parentId'] === 'parent-one';
}));
$parentTwoChildren = array_values(array_filter($scopedChildren, function ($record) {
    return $record['parentId'] === 'parent-two';
}));
assert_same(
    'child-one',
    wbo_string_field(wbo_unique_match($parentOneChildren, 'shared-child-alias', 'urlSlug'), 'id'),
    'child aliases resolve within their first parent scope',
);
assert_same(
    'child-two',
    wbo_string_field(wbo_unique_match($parentTwoChildren, 'shared-child-alias', 'urlSlug'), 'id'),
    'child aliases resolve within their second parent scope',
);

$unsafeAliases = array(
    'id' => 'safe',
    'urlSlug' => 'safe',
    'sourceSlug' => 'old-safe',
    'sourceAliases' => array('safe-alias', 'bad/path', 'bad\\path', "bad\npath", ' leading', 42, null),
);
assert_same(
    array('old-safe', 'safe-alias'),
    wbo_route_alias_values($unsafeAliases),
    'only safe string aliases are considered',
);

$routeCount = 0;
$_SERVER['REQUEST_URI'] = '/categorieen/';
assert_same(array(), wbo_request_segments(), 'category index route');
$routeCount++;

foreach ($parents as $parent) {
    $_SERVER['REQUEST_URI'] = route_path(array($parent['urlSlug']));
    $segments = wbo_request_segments();
    assert_same(1, count($segments), 'parent route segment count');
    $match = wbo_unique_match($parents, $segments[0], 'urlSlug');
    assert_same((string) $parent['id'], wbo_string_field($match, 'id'), 'existing parent route');
    $routeCount++;
}

foreach ($children as $child) {
    $parentId = (string) $child['parentId'];
    $parent = null;
    foreach ($parents as $candidate) {
        if ((string) $candidate['id'] === $parentId) {
            $parent = $candidate;
            break;
        }
    }
    assert_same(true, is_array($parent), 'child has a parent');
    $_SERVER['REQUEST_URI'] = route_path(array($parent['urlSlug'], $child['urlSlug']));
    $segments = wbo_request_segments();
    assert_same(2, count($segments), 'child route segment count');
    $matchedParent = wbo_unique_match($parents, $segments[0], 'urlSlug');
    assert_same($parentId, wbo_string_field($matchedParent, 'id'), 'existing child route parent');
    $matchedChildren = array_values(array_filter($children, function ($record) use ($parentId) {
        return (string) $record['parentId'] === $parentId;
    }));
    $matchedChild = wbo_unique_match($matchedChildren, $segments[1], 'urlSlug');
    assert_same((string) $child['id'], wbo_string_field($matchedChild, 'id'), 'existing child route');
    $routeCount++;
}

assert_same(261, $routeCount, 'index plus all 260 existing category routes');
fwrite(STDOUT, "PASS: 260 sourceSlug values, all 16 declared aliases, ambiguity/scope guards, and all 261 existing routes\n");