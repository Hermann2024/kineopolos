"use client";

import { useMemo, useState } from "react";
import { CLINICAL_INSTRUMENTS, computeInstrumentScore, interpretScore } from "@/lib/clinical-scores";
import { saveClinicalScoreAction } from "@/lib/actions/clinical";
import { Button, Field, Input, Select } from "./ui";

export function ScoreForm({
  patients,
}: {
  patients: { id: string; label: string }[];
}) {
  const [instrumentId, setInstrumentId] = useState("ODI");
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const instrument = useMemo(
    () => CLINICAL_INSTRUMENTS.find((i) => i.id === instrumentId)!,
    [instrumentId],
  );

  const preview = computeInstrumentScore(instrumentId, answers);

  return (
    <form action={saveClinicalScoreAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Patient">
          <Select name="patientId" required defaultValue="">
            <option value="" disabled>
              Choisir…
            </option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Instrument">
          <Select
            name="instrument"
            value={instrumentId}
            onChange={(e) => {
              setInstrumentId(e.target.value);
              setAnswers({});
            }}
          >
            {CLINICAL_INSTRUMENTS.map((i) => (
              <option key={i.id} value={i.id}>
                {i.short} — {i.title}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <p className="text-sm text-[var(--muted)]">{instrument.description}</p>

      <div className="list-card max-h-[420px] space-y-3 overflow-y-auto">
        {instrument.questions.map((q) => (
          <div key={q.id}>
            <label className="mb-1 block text-sm font-medium">{q.label}</label>
            <Select
              name={`q_${q.id}`}
              value={answers[q.id] ?? ""}
              onChange={(e) =>
                setAnswers((prev) => ({
                  ...prev,
                  [q.id]: Number(e.target.value),
                }))
              }
              required
            >
              <option value="" disabled>
                Réponse…
              </option>
              {q.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value} — {o.label}
                </option>
              ))}
            </Select>
          </div>
        ))}
      </div>

      <Field label="Note (optionnel)">
        <Input name="note" placeholder="Contexte, bilatéral, post-op…" />
      </Field>

      {preview ? (
        <div className="highlight-panel text-sm">
          Score live : <strong>{preview.score}</strong> / {preview.maxScore}
          {preview.percent != null ? ` (${preview.percent} %)` : ""} —{" "}
          {interpretScore(instrumentId, preview.score, preview.percent)}
        </div>
      ) : null}

      <Button type="submit">Enregistrer le score</Button>
    </form>
  );
}
