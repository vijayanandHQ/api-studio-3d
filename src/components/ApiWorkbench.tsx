"use client";

import React, { useEffect, useRef } from "react";
import { useApiStore } from "@/store/useApiStore";
import { generateCurlCommand } from "@/lib/http-utils";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { StudioSidebar } from "@/components/layout/StudioSidebar";
import { Hero3DStage } from "@/components/three/Hero3DStage";
import { RequestBuilder } from "@/components/request/RequestBuilder";
import { ResponseViewer } from "@/components/response/ResponseViewer";
import { DocsModal, ShortcutsModal } from "@/components/modals/DocsModal";
import { ExternalCredWarningModal } from "@/components/modals/ExternalCredWarningModal";
import { ToastContainer } from "@/components/ui/ToastContainer";

export function ApiWorkbench() {
  const {
    theme,
    hydrateFromStorage,
    settings,
    heroExpanded,
    setHeroExpanded,
    telemetryPhase,
    draft,
    response,
    isSending,
    docsModalOpen,
    shortcutsModalOpen,
    pendingExternalWarning,
    mobileSidebarOpen,
    sendRequest,
    cancelRequest,
    setDocsModalOpen,
    setShortcutsModalOpen,
    cancelExternalSend,
    setMobileSidebarOpen,
    pushToast,
  } = useApiStore();

  const urlInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key === "Enter") {
        e.preventDefault();
        void sendRequest();
        return;
      }

      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        urlInputRef.current?.focus();
        urlInputRef.current?.select();
        return;
      }

      if (
        mod &&
        e.shiftKey &&
        e.key.toLowerCase() === "c" &&
        !window.getSelection()?.toString()
      ) {
        e.preventDefault();
        const cmd = generateCurlCommand(draft, settings.maskSecretsInCurl);
        void navigator.clipboard.writeText(cmd).then(() => {
          pushToast({
            title: "cURL copied (shortcut)",
            variant: "success",
          });
        });
        return;
      }

      if (e.key === "Escape") {
        if (pendingExternalWarning) {
          cancelExternalSend();
        } else if (docsModalOpen) {
          setDocsModalOpen(false);
        } else if (shortcutsModalOpen) {
          setShortcutsModalOpen(false);
        } else if (mobileSidebarOpen) {
          setMobileSidebarOpen(false);
        } else if (isSending) {
          cancelRequest();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    sendRequest,
    draft,
    settings.maskSecretsInCurl,
    pushToast,
    pendingExternalWarning,
    cancelExternalSend,
    docsModalOpen,
    setDocsModalOpen,
    shortcutsModalOpen,
    setShortcutsModalOpen,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    isSending,
    cancelRequest,
  ]);

  return (
    <div
      data-theme={theme}
      className="studio-grid-bg flex min-h-screen flex-col text-slate-100"
    >
      <StudioHeader />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-3 py-4 sm:px-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <div className="lg:sticky lg:top-[74px] lg:h-[calc(100vh-96px)]">
              <StudioSidebar />
            </div>
          </div>

          {/* Main Workspace */}
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-9">
            {settings.show3DHero && (
              <Hero3DStage
                phase={telemetryPhase}
                method={draft.method}
                expanded={heroExpanded}
                onToggleExpanded={() => setHeroExpanded(!heroExpanded)}
                lowPowerMode={settings.lowPowerMode}
                lastStatus={response?.status ?? null}
                lastDurationMs={response?.durationMs ?? null}
              />
            )}

            <RequestBuilder urlInputRef={urlInputRef} />
            <ResponseViewer />
          </div>
        </div>
      </main>

      <DocsModal />
      <ShortcutsModal />
      <ExternalCredWarningModal />
      <ToastContainer />
    </div>
  );
}
