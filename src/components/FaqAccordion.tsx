"use client";

import React, { useState } from "react";

export interface AccordionItemData {
  _id: string;
  acc_title: string;
  acc_content: string;
  ekit_acc_is_active?: string;
}

export default function FaqAccordion({
  items,
}: {
  items: AccordionItemData[];
  styleVariant?: string;
}) {
  const initialIndex = items.findIndex((x) => x.ekit_acc_is_active === "yes");
  const defaultIdx = initialIndex >= 0 ? initialIndex : 0;

  const [openSet, setOpenSet] = useState<Set<number>>(
    () => new Set([defaultIdx])
  );

  const allExpanded = items.length > 0 && openSet.size === items.length;

  const toggleItem = (idx: number) => {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (allExpanded) {
      setOpenSet(new Set());
    } else {
      setOpenSet(new Set(items.map((_, i) => i)));
    }
  };

  return (
    <div className="nlh-faq2-accordion-wrap">
      <div className="nlh-faq2-list-toolbar">
        <span className="nlh-faq2-list-count">
          <span className="nlh-faq2-list-dot" aria-hidden="true" />
          {items.length} Transparent Answers
        </span>
        <button
          type="button"
          className="nlh-faq2-expand-all"
          onClick={toggleAll}
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>

      <div className="nlh-faq2-accordion" role="presentation">
        {items.map((item, idx) => {
          const isOpen = openSet.has(idx);
          const panelId = `nlh-faq-panel-${item._id || idx}`;
          const btnId = `nlh-faq-btn-${item._id || idx}`;
          const num = String(idx + 1).padStart(2, "0");

          return (
            <div
              key={item._id || idx}
              className={`nlh-faq2-card${isOpen ? " is-open" : ""}`}
            >
              <h3 className="nlh-faq2-card-heading" id={btnId}>
                <button
                  type="button"
                  className="nlh-faq2-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(idx)}
                >
                  <span className="nlh-faq2-q-wrap">
                    <span className="nlh-faq2-num" aria-hidden="true">
                      {num}
                    </span>
                    <span className="nlh-faq2-q-text">{item.acc_title}</span>
                  </span>

                  <span className="nlh-faq2-toggle" aria-hidden="true">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="12" y1="5" x2="12" y2="19" className="nlh-faq2-plus-v" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </span>
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                className={`nlh-faq2-panel-shell${isOpen ? " is-open" : ""}`}
              >
                <div className="nlh-faq2-panel-inner">
                  <div className="nlh-faq2-panel">
                    <div
                      className="nlh-faq2-answer"
                      dangerouslySetInnerHTML={{ __html: item.acc_content }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
