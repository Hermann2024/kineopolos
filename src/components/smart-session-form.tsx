"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Sparkles } from "lucide-react";
import { CARE_PROTOCOLS, generateSessionDraft } from "@/lib/protocols";
import { createSessionNoteAction } from "@/lib/actions/sessions";
import { BodyChartEditor } from "./body-chart";
import { VoiceDictation } from "./voice-dictation";
import { Button, Field, Input, Select, Textarea } from "./ui";

type PatientOption = { id: string; label: string };

function localDatetimeValue(d = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function SmartSessionForm({
  patients,
  defaultPatientId,
  defaultProtocolId,
  defaultDate,
}: {
  patients: PatientOption[];
  defaultPatientId?: string;
  defaultProtocolId?: string;
  /** Valeur serveur stable pour éviter le mismatch d’hydratation */
  defaultDate?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [patientId, setPatientId] = useState(defaultPatientId || "");
  const [motif, setMotif] = useState("");
  const [protocolId, setProtocolId] = useState(defaultProtocolId || "");
  const [sessionDate, setSessionDate] = useState(defaultDate || "");
  const [painScore, setPainScore] = useState("4");
  const [dictation, setDictation] = useState("");
  const [anamnese, setAnamnese] = useState("");
  const [assessment, setAssessment] = useState("");
  const [treatment, setTreatment] = useState("");
  const [techniques, setTechniques] = useState("");
  const [evolution, setEvolution] = useState("");
  const [goals, setGoals] = useState("");
  const [nextSteps, setNextSteps] = useState("");

  useEffect(() => {
    if (!sessionDate) setSessionDate(localDatetimeValue());
  }, [sessionDate]);

  useEffect(() => {
    if (!defaultProtocolId) return;
    const p = CARE_PROTOCOLS.find((x) => x.id === defaultProtocolId);
    if (p) {
      setProtocolId(p.id);
      setMotif((m) => m || p.title);
    }
  }, [defaultProtocolId]);

  const protocol = useMemo(
    () => CARE_PROTOCOLS.find((p) => p.id === protocolId),
    [protocolId],
  );

  function runAiAssist() {
    const draft = generateSessionDraft({
      motif: motif || protocol?.title || "",
      painScore: painScore ? Number(painScore) : null,
      protocolId: protocolId || null,
      rawNotes: dictation,
    });
    setMotif(draft.motif);
    setAnamnese(draft.anamnese);
    setAssessment(draft.assessment);
    setTreatment(draft.treatment);
    setTechniques(draft.techniques);
    setEvolution(draft.evolution);
    setGoals(draft.goals);
    setNextSteps(draft.nextSteps);
  }

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setError(null);
        startTransition(async () => {
          try {
            const res = await createSessionNoteAction(fd);
            if (!res.ok) {
              setError(res.error);
              return;
            }
            // Navigation hard : évite le crash RSC
            // « chunk.reason.enqueueModel is not a function » (Next 16 + router.push/refresh).
            window.location.assign(`/patients/${res.patientId}`);
          } catch (err) {
            const message =
              err instanceof Error ? err.message : "Erreur à l’enregistrement";
            setError(message);
          }
        });
      }}
    >
      <Field label="Patient">
        <Select
          name="patientId"
          required
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
        >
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
      <Field label="Date">
        <Input
          name="date"
          type="datetime-local"
          value={sessionDate}
          onChange={(e) => setSessionDate(e.target.value)}
          suppressHydrationWarning
        />
      </Field>
      <Field label="Protocole métier (optionnel)">
        <Select
          value={protocolId}
          onChange={(e) => {
            setProtocolId(e.target.value);
            const p = CARE_PROTOCOLS.find((x) => x.id === e.target.value);
            if (p && !motif) setMotif(p.title);
          }}
        >
          <option value="">Libre</option>
          {CARE_PROTOCOLS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="EVA douleur">
        <Input
          name="painScore"
          type="number"
          min={0}
          max={10}
          value={painScore}
          onChange={(e) => setPainScore(e.target.value)}
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Motif">
          <Input
            name="motif"
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            placeholder="Lombalgie, post-LCA…"
          />
        </Field>
      </div>

      <div className="highlight-panel sm:col-span-2">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[var(--brand-dark)]">
            Assistant clinique (IA locale + dictée)
          </p>
          <Button type="button" onClick={runAiAssist}>
            <Sparkles className="h-4 w-4" />
            Générer la note
          </Button>
        </div>
        <VoiceDictation value={dictation} onChange={setDictation} />
        <Textarea
          className="mt-3"
          rows={3}
          placeholder="Dictez ou saisissez les éléments bruts de séance…"
          value={dictation}
          onChange={(e) => setDictation(e.target.value)}
        />
        {protocol ? (
          <p className="mt-2 text-xs text-[var(--muted)]">
            Protocole chargé : {protocol.specialty} · {protocol.duration}
          </p>
        ) : null}
      </div>

      <div className="sm:col-span-2">
        <Field label="Anamnèse">
          <Textarea
            name="anamnese"
            rows={2}
            value={anamnese}
            onChange={(e) => setAnamnese(e.target.value)}
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Bilan / tests">
          <Textarea
            name="assessment"
            rows={2}
            value={assessment}
            onChange={(e) => setAssessment(e.target.value)}
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Traitement">
          <Textarea
            name="treatment"
            rows={2}
            value={treatment}
            onChange={(e) => setTreatment(e.target.value)}
          />
        </Field>
      </div>
      <Field label="Techniques">
        <Input
          name="techniques"
          value={techniques}
          onChange={(e) => setTechniques(e.target.value)}
        />
      </Field>
      <Field label="Objectifs">
        <Input name="goals" value={goals} onChange={(e) => setGoals(e.target.value)} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Évolution">
          <Textarea
            name="evolution"
            rows={2}
            value={evolution}
            onChange={(e) => setEvolution(e.target.value)}
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Prochaine étape">
          <Input
            name="nextSteps"
            value={nextSteps}
            onChange={(e) => setNextSteps(e.target.value)}
          />
        </Field>
      </div>
      <Input type="hidden" name="duration" value="30" />
      <div className="sm:col-span-2">
        <p className="mb-2 text-sm font-medium">Schéma corporel interactif</p>
        <BodyChartEditor />
      </div>
      {error ? (
        <p className="sm:col-span-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer la séance"}
        </Button>
      </div>
    </form>
  );
}
