"use client";

import { useState } from "react";
import {
  EMPTY_VALUES,
  FORM_SECTIONS,
  type FormFieldId,
  type FormValues,
} from "@/lib/formFields";
import { fillWaiverPdf, triggerDownload } from "@/lib/fillPdf";
import { todayDisplayLocal } from "@/lib/signatures";
import SignaturePad from "./SignaturePad";

export default function WaiverForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [waiverSig, setWaiverSig] = useState<string | null>(null);
  const [poaSig, setPoaSig] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const todayLabel = todayDisplayLocal();

  function update(id: FormFieldId, value: string) {
    setValues((prev) => ({ ...prev, [id]: value }));
  }

  async function onDownload() {
    setBusy(true);
    setError(null);
    try {
      const { bytes, filename } = await fillWaiverPdf(values, {
        waiver: waiverSig,
        poa: poaSig,
      });
      triggerDownload(bytes, filename);
    } catch (e) {
      setError(e instanceof Error ? e.message : "שגיאה ביצירת ה‑PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-shell">
      <header className="hero">
        <p className="eyebrow">מרכז יום צהלון</p>
        <h1>טופס בקשת מידע רפואי וויתור סודיות</h1>
        <p className="lede">
          מלאו את השדות, חתמו בעכבר או באצבע, והורידו PDF. התאריך מתמלא
          אוטומטית להיום ({todayLabel}).
        </p>
      </header>

      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          void onDownload();
        }}
      >
        {FORM_SECTIONS.map((section) => (
          <section key={section.id} className="section">
            <div className="section-head">
              <h2>{section.title}</h2>
              {section.description ? <p>{section.description}</p> : null}
            </div>
            <div
              className={`grid cols-${section.columns ?? 2}`}
              style={{ ["--cols" as string]: String(section.columns ?? 2) }}
            >
              {section.fields.map((field) => (
                <label key={field.id} className="field">
                  <span className="label">{field.label}</span>
                  {field.type === "long" ? (
                    <textarea
                      rows={3}
                      value={values[field.id]}
                      onChange={(e) => update(field.id, e.target.value)}
                      dir="rtl"
                    />
                  ) : (
                    <input
                      type="text"
                      value={values[field.id]}
                      onChange={(e) => update(field.id, e.target.value)}
                      dir="rtl"
                    />
                  )}
                  {field.hint ? <span className="hint">{field.hint}</span> : null}
                </label>
              ))}
            </div>

            {section.id === "part-b-sign" ? (
              <SignaturePad
                label="חתימה (במקרה של חסוי — חתימת אפוטרופוס)"
                value={waiverSig}
                onChange={setWaiverSig}
              />
            ) : null}

            {section.id === "poa" ? (
              <SignaturePad
                label="חתימה — ייפוי כוח"
                value={poaSig}
                onChange={setPoaSig}
              />
            ) : null}
          </section>
        ))}

        <div className="actions">
          <button type="submit" disabled={busy}>
            {busy ? "יוצר PDF…" : "הורדת PDF"}
          </button>
          {error ? <p className="error">{error}</p> : null}
          <p className="footnote">
            ה‑PDF מבוסס על התבנית המקורית. תאריכים = היום. חתימות מצוירות נכנסות
            למסמך. שם הקובץ: שם פרטי + שם משפחה. הנתונים לא נשמרים בשרת.
          </p>
        </div>
      </form>
    </div>
  );
}
