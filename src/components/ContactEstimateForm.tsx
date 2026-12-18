"use client";

import React, { useState, useId, useRef } from "react";
import { useSiteContact } from "@/components/SiteContactProvider";

export interface ElementorFormField {
  _id: string;
  custom_id: string;
  field_type?: string;
  field_label?: string;
  placeholder?: string;
  required?: string;
  width?: string;
  field_options?: string;
}

interface ContactEstimateFormProps {
  formName?: string;
  fields: ElementorFormField[];
  buttonText?: string;
  buttonAlign?: string;
  buttonSize?: string;
  successMessage?: string;
  errorMessage?: string;
  requiredMessage?: string;
}

function getAutocomplete(field: ElementorFormField): string | undefined {
  const label = (
    field.field_label ||
    field.placeholder ||
    field.custom_id ||
    ""
  ).toLowerCase();
  if (label.includes("first name")) return "given-name";
  if (label.includes("last name")) return "family-name";
  if (label === "name" || label.includes("full name")) return "name";
  if (field.field_type === "email" || label.includes("email")) return "email";
  if (field.field_type === "tel" || label.includes("phone")) return "tel";
  if (label.includes("address")) return "street-address";
  return undefined;
}

function getSelectOptions(field: ElementorFormField): string[] {
  if (field.field_type !== "select" || !field.field_options) return [];
  return field.field_options
    .split("\n")
    .map((o) => o.trim())
    .filter(Boolean);
}

export default function ContactEstimateForm({
  formName = "Website Contact Form",
  fields,
  buttonText = "Send Now",
  buttonAlign = "stretch",
  buttonSize = "sm",
  successMessage = "Thank you! Your submission was received. We will contact you shortly.",
  errorMessage,
  requiredMessage = "This field is required.",
}: ContactEstimateFormProps) {
  const { phoneDisplay } = useSiteContact();
  const resolvedErrorMessage =
    errorMessage ||
    `Your submission failed because of an error. Please try again or call ${phoneDisplay}.`;
  const formUid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const getFieldValue = (field: ElementorFormField): string => {
    const key = field.custom_id || field._id;
    if (values[key] !== undefined) return values[key];
    if (field.field_type === "select") {
      const opts = getSelectOptions(field);
      return opts[0] || "";
    }
    return "";
  };

  const validateField = (field: ElementorFormField, rawVal: string): string => {
    const val = (rawVal || "").trim();
    const isReq = field.required === "true" || field.required === "yes";
    if (isReq && !val) {
      return requiredMessage;
    }
    if (val && field.field_type === "email") {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      if (!ok) return "Please enter a valid email address.";
    }
    return "";
  };

  const handleChange = (field: ElementorFormField, nextVal: string) => {
    const key = field.custom_id || field._id;
    setValues((prev) => ({ ...prev, [key]: nextVal }));
    if (errors[key]) {
      const err = validateField(field, nextVal);
      if (!err) {
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy[key];
          return copy;
        });
      }
    }
  };

  const handleBlur = (field: ElementorFormField) => {
    const key = field.custom_id || field._id;
    const currentVal = getFieldValue(field);
    if (!touched[key] && !currentVal) return;
    const err = validateField(field, currentVal);
    if (err) {
      setErrors((prev) => ({ ...prev, [key]: err }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    const nextErrors: Record<string, string> = {};
    let firstInvalidId: string | null = null;
    const normalizedValues: Record<string, string> = {};
    const labeledFields: { label: string; value: string }[] = [];
    let replyTo = "";

    for (const f of fields) {
      const key = f.custom_id || f._id;
      const val = getFieldValue(f).trim();
      const err = validateField(f, val);
      if (err) {
        nextErrors[key] = err;
        if (!firstInvalidId) {
          firstInvalidId = `${formUid}-${key}`;
        }
      }
      normalizedValues[key] = val;
      const label =
        f.field_label ||
        (f.field_type === "select" ? "Select Service" : f.placeholder) ||
        key;
      if (val) {
        labeledFields.push({ label, value: val });
      }
      if (!replyTo && (f.field_type === "email" || /email/i.test(label)) && val) {
        replyTo = val;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (firstInvalidId) {
        document.getElementById(firstInvalidId)?.focus();
      }
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formName,
          pageUrl: typeof window !== "undefined" ? window.location.href : "",
          replyTo,
          labeledFields,
          values: normalizedValues,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
      } | null;

      if (res.ok && json?.ok !== false) {
        setStatus({ type: "success", text: successMessage });
        setValues({});
        setErrors({});
        setTouched({});
      } else {
        setStatus({
          type: "error",
          text: json?.message || resolvedErrorMessage,
        });
      }
    } catch {
      setStatus({ type: "error", text: resolvedErrorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      ref={formRef}
      className="elementor-form"
      method="post"
      name={formName}
      aria-label={formName}
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="elementor-form-fields-wrapper elementor-labels-above">
        {fields.map((field) => {
          const key = field.custom_id || field._id;
          const inputId = `${formUid}-${key}`;
          const errId = `${inputId}-error`;
          const ftype = field.field_type || "text";
          const colWidth = field.width || "100";
          const isReq = field.required === "true" || field.required === "yes";
          const visibleLabel = field.field_label;
          const accessibleLabel =
            visibleLabel ||
            (ftype === "select" ? "Select Service" : field.placeholder) ||
            key ||
            "Field";
          const errMsg = errors[key];
          const autoComplete = getAutocomplete(field);
          const isPhone =
            ftype === "tel" ||
            (ftype === "number" &&
              accessibleLabel.toLowerCase().includes("phone"));

          const options = getSelectOptions(field);
          const currentVal = getFieldValue(field);

          return (
            <div
              key={field._id}
              className={`elementor-field-type-${
                isPhone ? "tel" : ftype
              } elementor-field-group elementor-column elementor-field-group-${key} elementor-col-${colWidth}${
                isReq ? " elementor-field-required" : ""
              }`}
            >
              <label
                htmlFor={inputId}
                className={`elementor-field-label${
                  visibleLabel ? "" : " elementor-screen-only"
                }`}
              >
                {accessibleLabel}
              </label>

              {ftype === "textarea" ? (
                <textarea
                  id={inputId}
                  name={key}
                  rows={4}
                  placeholder={field.placeholder || ""}
                  required={isReq}
                  value={currentVal}
                  aria-invalid={errMsg ? "true" : undefined}
                  aria-describedby={errMsg ? errId : undefined}
                  className="elementor-field-textual elementor-field elementor-size-sm"
                  onChange={(e) => {
                    setTouched((p) => ({ ...p, [key]: true }));
                    handleChange(field, e.target.value);
                  }}
                  onBlur={() => handleBlur(field)}
                />
              ) : ftype === "select" ? (
                <div className="elementor-field elementor-select-wrapper">
                  <select
                    id={inputId}
                    name={key}
                    required={isReq}
                    value={currentVal}
                    aria-invalid={errMsg ? "true" : undefined}
                    aria-describedby={errMsg ? errId : undefined}
                    className="elementor-field-textual elementor-size-sm"
                    onChange={(e) => {
                      setTouched((p) => ({ ...p, [key]: true }));
                      handleChange(field, e.target.value);
                    }}
                    onBlur={() => handleBlur(field)}
                  >
                    {options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <input
                  id={inputId}
                  name={key}
                  type={isPhone ? "tel" : ftype === "email" ? "email" : "text"}
                  inputMode={isPhone ? "tel" : undefined}
                  autoComplete={autoComplete}
                  autoCorrect={ftype === "email" ? "off" : undefined}
                  autoCapitalize={ftype === "email" ? "none" : undefined}
                  spellCheck={ftype === "email" ? false : undefined}
                  placeholder={field.placeholder || ""}
                  required={isReq}
                  value={currentVal}
                  aria-invalid={errMsg ? "true" : undefined}
                  aria-describedby={errMsg ? errId : undefined}
                  className="elementor-field elementor-size-sm elementor-field-textual"
                  onChange={(e) => {
                    setTouched((p) => ({ ...p, [key]: true }));
                    handleChange(field, e.target.value);
                  }}
                  onBlur={() => handleBlur(field)}
                />
              )}

              {errMsg && (
                <span id={errId} className="nlh-field-error" role="alert">
                  {errMsg}
                </span>
              )}
            </div>
          );
        })}

        <div
          className={`elementor-field-group elementor-column elementor-field-type-submit elementor-col-100 e-form__buttons elementor-align-${buttonAlign}`}
        >
          <button
            type="submit"
            disabled={submitting}
            className={`elementor-button elementor-size-${buttonSize}`}
          >
            <span className="elementor-button-content-wrapper">
              <span className="elementor-button-text">
                {submitting ? "Sending..." : buttonText}
              </span>
            </span>
          </button>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`nlh-form-status${status ? ` is-${status.type}` : ""}`}
      >
        {status ? status.text : ""}
      </div>
    </form>
  );
}
