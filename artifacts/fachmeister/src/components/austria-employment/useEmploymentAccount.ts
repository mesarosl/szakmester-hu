import { useCallback, useEffect, useRef, useState } from "react";
import {
  apiError,
  fetchOfferAccountContext,
  submitEmploymentOffer,
  validPendingOfferReply,
  validWithdrawnOfferReply,
  withdrawEmploymentOffer,
} from "./employment-api";
import {
  initialDraft,
  offerFormError,
  type OfferDraft,
  type OfferSubmitPayload,
  type OwnOffer,
} from "./employment-types";

type ContextState = "idle" | "loading" | "ready" | "error";

export function useEmploymentAccount(active: boolean, refreshPublicResults: () => Promise<void>) {
  const [authenticated, setAuthenticated] = useState(false);
  const [csrf, setCsrf] = useState("");
  const [loginUrl, setLoginUrl] = useState("");
  const [ownOffers, setOwnOffers] = useState<OwnOffer[]>([]);
  const [contextState, setContextState] = useState<ContextState>("idle");
  const [contextError, setContextError] = useState("");
  const [ownOffersRefreshing, setOwnOffersRefreshing] = useState(false);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);
  const [draft, setDraft] = useState<OfferDraft>(initialDraft);
  const [submitError, setSubmitError] = useState("");
  const [submitNotice, setSubmitNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mutatingOfferId, setMutatingOfferId] = useState("");
  const [mutationMessage, setMutationMessage] = useState("");

  const contextControllerRef = useRef<AbortController | null>(null);
  const mutationControllerRef = useRef<AbortController | null>(null);
  const contextSequenceRef = useRef(0);
  const mutationSequenceRef = useRef(0);
  const contextStateRef = useRef<ContextState>("idle");
  const contextWaitersRef = useRef<Array<(confirmed: boolean) => void>>([]);
  const mutationBusyRef = useRef(false);
  const lastConfirmedAccountKeyRef = useRef<string | null | undefined>(undefined);
  const lastConfirmedPermissionRef = useRef<boolean | null>(null);
  const refreshPublicRef = useRef(refreshPublicResults);
  refreshPublicRef.current = refreshPublicResults;

  const cancelMutations = useCallback(() => {
    mutationSequenceRef.current += 1;
    mutationControllerRef.current?.abort();
    mutationControllerRef.current = null;
    mutationBusyRef.current = false;
    setSubmitting(false);
    setMutatingOfferId("");
  }, []);

  const clearPrivateAccountState = useCallback(() => {
    cancelMutations();
    setAuthenticated(false);
    setCsrf("");
    setLoginUrl("");
    setOwnOffers([]);
    setDraft(initialDraft());
    setSubmitError("");
    setSubmitNotice("");
    setMutationMessage("");
    setOfferDialogOpen(false);
  }, [cancelMutations]);

  const settleContextWaiters = useCallback((confirmed: boolean) => {
    const waiters = contextWaitersRef.current.splice(0);
    waiters.forEach((resolve) => resolve(confirmed));
  }, []);

  const waitForContextConfirmation = useCallback((): Promise<boolean> => {
    if (contextStateRef.current !== "loading") {
      return Promise.resolve(contextStateRef.current === "ready" && lastConfirmedPermissionRef.current === true);
    }
    return new Promise((resolve) => contextWaitersRef.current.push(resolve));
  }, []);

  const loadOwnContext = useCallback(async (): Promise<boolean> => {
    contextControllerRef.current?.abort();
    const controller = new AbortController();
    contextControllerRef.current = controller;
    const sequence = ++contextSequenceRef.current;

    contextStateRef.current = "loading";
    setContextState("loading");
    setContextError("");
    setAuthenticated(false);
    setCsrf("");
    setLoginUrl("");
    setOwnOffers([]);
    setOwnOffersRefreshing(true);

    try {
      const context = await fetchOfferAccountContext(controller.signal);
      if (controller.signal.aborted || sequence !== contextSequenceRef.current) return false;

      const previousKey = lastConfirmedAccountKeyRef.current;
      const previousPermission = lastConfirmedPermissionRef.current;
      const previouslyConfirmed = previousKey !== undefined;
      const identityOrPermissionChanged = previouslyConfirmed &&
        (previousKey !== context.accountKey || previousPermission !== context.authenticated);

      if (identityOrPermissionChanged) clearPrivateAccountState();
      lastConfirmedAccountKeyRef.current = context.accountKey;
      lastConfirmedPermissionRef.current = context.authenticated;

      if (context.authenticated) {
        setAuthenticated(true);
        setCsrf(context.csrf);
        setLoginUrl(context.loginUrl);
        setOwnOffers(context.offers);
      } else {
        setAuthenticated(false);
        setCsrf("");
        setLoginUrl(context.loginUrl);
        setOwnOffers([]);
      }
      contextStateRef.current = "ready";
      setContextState("ready");
      settleContextWaiters(true);
      return true;
    } catch (cause) {
      if (controller.signal.aborted || sequence !== contextSequenceRef.current) return false;
      // A failed or malformed refresh is not evidence of a different account.
      // Keep the last confirmed key and local draft, but leave private UI disabled.
      setAuthenticated(false);
      setCsrf("");
      setLoginUrl("");
      setOwnOffers([]);
      setContextError(cause instanceof Error ? cause.message : "Der Kontostatus konnte nicht geladen werden.");
      contextStateRef.current = "error";
      setContextState("error");
      settleContextWaiters(false);
      return false;
    } finally {
      if (sequence === contextSequenceRef.current) setOwnOffersRefreshing(false);
    }
  }, [clearPrivateAccountState, settleContextWaiters]);

  useEffect(() => {
    if (active) {
      void loadOwnContext();
      return;
    }
    contextControllerRef.current?.abort();
    contextSequenceRef.current += 1;
    cancelMutations();
    setAuthenticated(false);
    setCsrf("");
    setLoginUrl("");
    setOwnOffers([]);
    setOwnOffersRefreshing(false);
    contextStateRef.current = "idle";
    setContextState("idle");
    settleContextWaiters(false);
    setContextError("");
    setOfferDialogOpen(false);
  }, [active, cancelMutations, loadOwnContext, settleContextWaiters]);

  useEffect(() => {
    const onFocus = () => {
      if (active) void loadOwnContext();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [active, loadOwnContext]);

  useEffect(() => () => {
    contextControllerRef.current?.abort();
    mutationControllerRef.current?.abort();
    contextSequenceRef.current += 1;
    mutationSequenceRef.current += 1;
    const waiters = contextWaitersRef.current.splice(0);
    waiters.forEach((resolve) => resolve(false));
  }, []);

  const openOfferDialog = useCallback(() => {
    setOfferDialogOpen(true);
    setSubmitError("");
    setSubmitNotice("");
    if (active) void loadOwnContext();
  }, [active, loadOwnContext]);

  const closeOfferDialog = useCallback(() => setOfferDialogOpen(false), []);

  const updateDraft = useCallback(<K extends keyof OfferDraft>(key: K, value: OfferDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setSubmitError("");
  }, []);

  const submitOffer = useCallback(async () => {
    const validation = offerFormError(draft);
    if (validation) {
      setSubmitError(validation);
      return;
    }
    const accountKey = lastConfirmedAccountKeyRef.current;
    if (!authenticated || !csrf || !accountKey || lastConfirmedPermissionRef.current !== true) {
      setSubmitError("Bitte prüfen Sie zuerst erneut Ihre österreichische Anmeldung.");
      return;
    }

    const submitPayload: OfferSubmitPayload = {
      action: "submit",
      title: draft.title.trim(),
      company: draft.company.trim(),
      description: draft.description.trim(),
      city: draft.city.trim(),
      county: draft.county,
      category: draft.category,
      subcategory: draft.subcategory,
      workType: draft.workType as OfferSubmitPayload["workType"],
      positions: Number(draft.positions),
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      consent: draft.consent,
      expiresAt: draft.expiresAt,
    };
    setSubmitting(true);
    mutationBusyRef.current = true;
    setSubmitError("");
    setSubmitNotice("");
    const controller = new AbortController();
    const sequence = ++mutationSequenceRef.current;
    mutationControllerRef.current?.abort();
    mutationControllerRef.current = controller;

    try {
      const { response, payload } = await submitEmploymentOffer(submitPayload, csrf, controller.signal);
      if (contextStateRef.current === "loading") {
        const contextConfirmed = await waitForContextConfirmation();
        if (!contextConfirmed) return;
      }
      if (controller.signal.aborted || sequence !== mutationSequenceRef.current ||
          accountKey !== lastConfirmedAccountKeyRef.current ||
          contextStateRef.current !== "ready" || lastConfirmedPermissionRef.current !== true) return;
      if (!validPendingOfferReply(response, payload)) {
        if (response.status === 401 || response.status === 403) void loadOwnContext();
        throw new Error(apiError(payload, "Das Inserat wurde nicht übermittelt. Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut."));
      }
      setDraft(initialDraft());
      setSubmitNotice("Das Inserat wurde zur Prüfung eingereicht. Bis zur Freigabe bleibt es privat.");
      setMutationMessage("");
      mutationBusyRef.current = false;
      if (mutationControllerRef.current === controller) mutationControllerRef.current = null;
      const [contextLoaded] = await Promise.all([loadOwnContext(), refreshPublicRef.current()]);
      if (!contextLoaded && accountKey === lastConfirmedAccountKeyRef.current) {
        setMutationMessage("Der Einreichungserfolg ist bestätigt; die private Inseratsliste konnte noch nicht aktualisiert werden.");
      }
    } catch (cause) {
      if (contextStateRef.current === "loading") {
        const contextConfirmed = await waitForContextConfirmation();
        if (!contextConfirmed) return;
      }
      if (!controller.signal.aborted && sequence === mutationSequenceRef.current &&
          accountKey === lastConfirmedAccountKeyRef.current && contextStateRef.current === "ready" &&
          lastConfirmedPermissionRef.current === true) {
        setSubmitError(cause instanceof Error ? cause.message : "Das Inserat konnte nicht übermittelt werden.");
      }
    } finally {
      if (sequence === mutationSequenceRef.current) {
        if (mutationControllerRef.current === controller) mutationControllerRef.current = null;
        mutationBusyRef.current = false;
        setSubmitting(false);
      }
    }
  }, [authenticated, csrf, draft, loadOwnContext, waitForContextConfirmation]);

  const withdrawOffer = useCallback(async (offerId: string) => {
    const accountKey = lastConfirmedAccountKeyRef.current;
    if (!authenticated || !csrf || !accountKey || lastConfirmedPermissionRef.current !== true || !offerId ||
        mutationBusyRef.current) return;
    if (!window.confirm("Möchten Sie dieses eigene Inserat wirklich zurückziehen?")) return;
    setMutatingOfferId(offerId);
    setMutationMessage("");
    mutationBusyRef.current = true;
    const controller = new AbortController();
    const sequence = ++mutationSequenceRef.current;
    mutationControllerRef.current?.abort();
    mutationControllerRef.current = controller;
    try {
      const { response, payload } = await withdrawEmploymentOffer(offerId, csrf, controller.signal);
      if (contextStateRef.current === "loading") {
        const contextConfirmed = await waitForContextConfirmation();
        if (!contextConfirmed) return;
      }
      if (controller.signal.aborted || sequence !== mutationSequenceRef.current ||
          accountKey !== lastConfirmedAccountKeyRef.current ||
          contextStateRef.current !== "ready" || lastConfirmedPermissionRef.current !== true) return;
      if (!validWithdrawnOfferReply(response, payload)) {
        if (response.status === 401 || response.status === 403) void loadOwnContext();
        throw new Error(apiError(payload, "Das Inserat wurde nicht zurückgezogen."));
      }
      setMutationMessage("Das Inserat wurde zurückgezogen.");
      mutationBusyRef.current = false;
      if (mutationControllerRef.current === controller) mutationControllerRef.current = null;
      const [contextLoaded] = await Promise.all([loadOwnContext(), refreshPublicRef.current()]);
      if (!contextLoaded && accountKey === lastConfirmedAccountKeyRef.current) {
        setMutationMessage("Das Inserat wurde zurückgezogen; die private Liste konnte noch nicht aktualisiert werden.");
      }
    } catch (cause) {
      if (contextStateRef.current === "loading") {
        const contextConfirmed = await waitForContextConfirmation();
        if (!contextConfirmed) return;
      }
      if (!controller.signal.aborted && sequence === mutationSequenceRef.current &&
          accountKey === lastConfirmedAccountKeyRef.current && contextStateRef.current === "ready" &&
          lastConfirmedPermissionRef.current === true) {
        setMutationMessage(cause instanceof Error ? cause.message : "Das Inserat konnte nicht zurückgezogen werden.");
      }
    } finally {
      if (sequence === mutationSequenceRef.current) {
        if (mutationControllerRef.current === controller) mutationControllerRef.current = null;
        mutationBusyRef.current = false;
        setMutatingOfferId("");
      }
    }
  }, [authenticated, csrf, loadOwnContext, waitForContextConfirmation]);

  return {
    authenticated,
    loginUrl,
    ownOffers,
    contextState,
    contextError,
    ownOffersRefreshing,
    offerDialogOpen,
    draft,
    submitError,
    submitNotice,
    submitting,
    mutatingOfferId,
    mutationBusy: submitting || Boolean(mutatingOfferId),
    mutationMessage,
    loadOwnContext,
    openOfferDialog,
    closeOfferDialog,
    updateDraft,
    submitOffer,
    withdrawOffer,
  };
}
