import { useState } from "react";
import { useLocation, useNavigationType, useSearchParams } from "react-router";

/**
 * Search text that lives in the address (`?q=` by default), so going back to a list, reloading
 * it or opening a shared link shows the same search.
 *
 * The router commits URL changes inside a React transition, so a value read back from the URL
 * lags one render behind the input. React then restores the stale value after each input
 * event, which breaks Korean IME composition. The input therefore owns the text, and the URL
 * follows it. Our own writes are REPLACE navigations, so typing adds no history entries; any
 * other navigation (a link, back or forward) is an outside change and resets the text from the
 * URL.
 *
 * `update` sets the text and, in the same navigation, lets the caller change other parameters
 * (`edit`). Each write is a new location, which `ScrollRestoration` would scroll to the top, so
 * the page keeps its scroll position unless the caller asks for `resetScroll`, as a list does when
 * it switches to another topic.
 */
export function useUrlSearchText(param = "q") {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigationType = useNavigationType();
  const urlText = searchParams.get(param) ?? "";
  const [text, setText] = useState(urlText);
  const [syncedLocationKey, setSyncedLocationKey] = useState(location.key);
  if (location.key !== syncedLocationKey) {
    setSyncedLocationKey(location.key);
    if (navigationType !== "REPLACE") setText(urlText);
  }

  function update(
    nextText: string,
    {
      edit,
      resetScroll = false,
    }: { readonly edit?: (params: URLSearchParams) => void; readonly resetScroll?: boolean } = {},
  ) {
    setText(nextText);
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (nextText) params.set(param, nextText);
        else params.delete(param);
        edit?.(params);
        return params;
      },
      { replace: true, preventScrollReset: !resetScroll },
    );
  }

  return { text, update, searchParams } as const;
}
