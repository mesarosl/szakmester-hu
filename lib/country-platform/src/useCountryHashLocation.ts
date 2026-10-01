import { useSyncExternalStore } from "react";
import { useHashLocation } from "wouter/use-hash-location";

const subscribe = (callback: () => void) => {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
  };
};

// Include native search in the subscription snapshot even when the route is
// unchanged, so clearing filters and browser Back notify every route consumer.
const snapshot = () => `${window.location.hash}\n${window.location.search}`;
const serverSnapshot = () => "#/\n";

export function useCountryHashLocation(): ReturnType<typeof useHashLocation> {
  const current = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const hash = current.split("\n")[0].replace(/^#/, "") || "/";
  const queryAt = hash.indexOf("?");
  const route = queryAt < 0 ? hash : hash.slice(0, queryAt);

  const navigate: ReturnType<typeof useHashLocation>[1] = (to, options = {}) => {
    const oldURL = window.location.href;
    const queryAt = to.indexOf("?");
    const path = (queryAt < 0 ? to : to.slice(0, queryAt)).replace(/^#?\/?/, "");
    const params = new URLSearchParams(queryAt < 0 ? "" : to.slice(queryAt + 1));
    // Script choice belongs only to Serbian country pages, not to the hub or
    // another country. All other filters are the destination's explicit query.
    if (/^srbija(?:\/|$)/.test(path) && !params.has("script")) {
      const script = new URLSearchParams(window.location.search).get("script");
      if (script === "lat" || script === "cyr") params.set("script", script);
    }
    const next = new URL(oldURL);
    next.hash = `/${path}`;
    next.search = params.toString(); // Empty means clear, not retain stale query.
    window.history[options.replace ? "replaceState" : "pushState"](options.state ?? null, "", next);
    window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL, newURL: next.href }));
  };
  return [route.startsWith("/") ? route : `/${route}`, navigate];
}

// Wouter links remain compatible with bookmarks and opening a new browser tab.
useCountryHashLocation.hrefs = (href: string) => `#${href}`;