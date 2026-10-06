<?php
declare(strict_types=1);
namespace InternationalContent;

/** Connect a reviewed LLM/editorial provider; no network calls occur on import. */
interface ArticleGenerator
{
    /** title, slug, description, language, intro, sections[{heading,text}], sources[{url,label}]. */
    public function generate(array $localizedBrief): array;
}

interface MediaProvider
{
    /** 1–2 licensed images: url, native-language alt, credit, license, source_url. */
    public function images(array $localizedBrief): array;
}

/** Useful for an existing AI integration or licensed stock-photo API adapter. */
final class CallbackArticleGenerator implements ArticleGenerator
{
    public function __construct(private readonly \Closure $callback) {}
    public function generate(array $localizedBrief): array { return ($this->callback)($localizedBrief); }
}
final class CallbackMediaProvider implements MediaProvider
{
    public function __construct(private readonly \Closure $callback) {}
    public function images(array $localizedBrief): array { return ($this->callback)($localizedBrief); }
}
