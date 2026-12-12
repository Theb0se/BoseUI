"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, ShieldAlert, X } from "lucide-react";
import { ToolShell } from "@/components/tools/ToolShell";
import { getToolBySlug } from "@/tools-lib/registry";
import { cn } from "@/lib/utils";
import {
  decodeJwt,
  verifyJwtHmacSignature,
  type JwtDecodeResult,
  type JwtVerifyStatus,
} from "./logic";

const TOOL_META = getToolBySlug("jwt-decoder")!;

export default function JwtDecoderTool() {
  const [input, setInput] = useState("");
  const [secret, setSecret] = useState("");
  const [result, setResult] = useState<JwtDecodeResult | null>(null);
  const [verifyState, setVerifyState] = useState<{
    status: JwtVerifyStatus;
    message: string;
  }>({ status: "idle", message: "" });

  const runDecode = useCallback(() => {
    setResult(decodeJwt(input));
  }, [input]);

  useEffect(() => {
    const timer = setTimeout(runDecode, 150);
    return () => clearTimeout(timer);
  }, [runDecode]);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!result?.ok || !result.signingInput) {
        if (active) setVerifyState({ status: "idle", message: "" });
        return;
      }
      const next = await verifyJwtHmacSignature({
        alg: result.alg,
        signingInput: result.signingInput,
        signaturePart: result.signaturePart,
        secret,
      });
      if (active) setVerifyState(next);
    }
    void verify();
    return () => {
      active = false;
    };
  }, [result, secret]);

  const optionsBar = (
    <div className="flex w-full flex-wrap items-center gap-3">
      <label className="flex min-w-[240px] flex-1 items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
        <span className="shrink-0 font-medium">HMAC Secret (HS256/384/512)</span>
        <input
          type="password"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder="Optional secret to verify HMAC signature locally..."
          className="h-7 flex-1 rounded-md border border-black/10 bg-white px-2.5 font-mono text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none dark:border-white/10 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
        />
      </label>

      {result?.ok && result.signingInput && secret && (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium",
            verifyState.status === "verified"
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : verifyState.status === "unsupported-alg"
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "bg-red-500/15 text-red-700 dark:text-red-300"
          )}
        >
          {verifyState.status === "verified" ? (
            <Check className="h-3 w-3" />
          ) : verifyState.status === "unsupported-alg" ? (
            <ShieldAlert className="h-3 w-3" />
          ) : (
            <X className="h-3 w-3" />
          )}
          <span>{verifyState.message}</span>
        </span>
      )}
    </div>
  );

  return (
    <ToolShell
      slug="jwt-decoder"
      input={input}
      onInputChange={setInput}
      output={result?.output ?? ""}
      error={result?.error ? { message: result.error } : null}
      durationMs={result?.durationMs ?? null}
      examples={TOOL_META.examples}
      onRun={runDecode}
      disablePersistence
      disableInputShare
      securityNotice="Don't paste production secrets into any website, including this one. Tokens are never saved or uploaded."
      downloadFilename="decoded-jwt.json"
      downloadMimeType="application/json;charset=utf-8"
      inputLabel="Encoded JWT"
      outputLabel="Decoded Header, Payload & Claims"
      inputPlaceholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
      emptyHint="Paste a non-production JWT on the left to decode its header, payload, and timestamps locally."
      optionsBar={optionsBar}
      renderOutput={() =>
        result?.ok && result.header ? (
          <div className="space-y-4">
            {/* Claim Timestamps */}
            {result.claimTimes.length > 0 && (
              <div className="divide-y divide-black/[0.06] overflow-hidden rounded-xl border border-black/10 dark:divide-white/[0.06] dark:border-white/10">
                <div className="bg-neutral-50 px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:bg-neutral-950 dark:text-neutral-400">
                  Token Timestamps
                </div>
                {result.claimTimes.map((item) => (
                  <div
                    key={item.claim}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-medium text-neutral-950 dark:text-white">
                        {item.label}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                        {item.isoUtc} ({item.epochSeconds})
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
                        {item.relative}
                      </span>
                      {item.isExpired !== undefined && (
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 font-mono text-[10px] font-medium",
                            item.isExpired
                              ? "bg-red-500/15 text-red-700 dark:text-red-300"
                              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          )}
                        >
                          {item.isExpired ? "Expired" : "Active"}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Header */}
            <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
              <div className="border-b border-black/10 bg-neutral-50 px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400">
                Header ({result.alg || "unspecified alg"})
              </div>
              <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-neutral-950 dark:text-neutral-100">
                {result.headerJson}
              </pre>
            </div>

            {/* Payload */}
            <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
              <div className="border-b border-black/10 bg-neutral-50 px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-400">
                Payload
              </div>
              <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-neutral-950 dark:text-neutral-100">
                {result.payloadJson}
              </pre>
            </div>
          </div>
        ) : null
      }
    />
  );
}
