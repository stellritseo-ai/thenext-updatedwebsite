"use client";

import React, { useState } from "react";
import siteData from "@/data/siteData.json";

export interface ReviewItem {
  id: string;
  user: string;
  user_photo?: string;
  text: string;
  rating: string;
  date: string;
  reply?: string;
  reviewId?: string;
}

function getFirstName(fullName: string): string {
  const cleaned = (fullName || "Customer").trim();
  const first = cleaned.split(/\s+/)[0] || "Customer";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function deduplicateReviews(
  items: { item: ReviewItem; platform: "thumbtack" | "google" | "bbb" }[]
) {
  const seen = new Set<string>();
  const unique: {
    item: ReviewItem;
    platform: "thumbtack" | "google" | "bbb";
  }[] = [];
  for (const entry of items) {
    const normText = (entry.item.text || "").trim().toLowerCase().slice(0, 120);
    const key = entry.item.reviewId || `${entry.platform}:${normText}`;
    if (!normText || seen.has(key)) continue;
    seen.add(key);
    unique.push(entry);
  }
  return unique;
}

function StarRow({
  rating,
  color = "#f6bb06",
}: {
  rating: number;
  color?: string;
}) {
  const full = Math.round(rating);
  return (
    <div className="nlh-stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill={n <= full ? color : "#dcdce6"}
          aria-hidden="true"
        >
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({
  item,
  platform,
  compact = false,
  blockMode = false,
}: {
  item: ReviewItem;
  platform: "thumbtack" | "google" | "bbb";
  compact?: boolean;
  blockMode?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const text = (item.text || "").trim();
  const limit = compact ? 115 : blockMode ? 165 : 180;
  const isLong = text.length > limit;
  const shownText =
    !isLong || expanded ? text : `${text.slice(0, limit).trim()}...`;
  const firstName = getFirstName(item.user);
  const initial = firstName.charAt(0).toUpperCase();
  const platformLabel =
    platform === "google"
      ? "Google"
      : platform === "bbb"
        ? "BBB"
        : "Thumbtack";

  const starColor =
    platform === "thumbtack"
      ? "#009FD9"
      : platform === "bbb"
        ? "#005A8B"
        : "#F59E0B";

  return (
    <article
      className={`nlh-review-card is-${platform}${compact ? " is-compact" : ""}${
        blockMode ? " is-block-card" : ""
      }${expanded ? " is-expanded" : ""}`}
    >
      <div className="nlh-review-header">
        <div className={`nlh-review-avatar is-${platform}`} aria-hidden="true">
          {initial}
        </div>
        <div className="nlh-review-meta">
          <div className="nlh-review-author">{firstName}</div>
          <div className="nlh-review-date">
            {platformLabel} Review · {item.date}
          </div>
        </div>
        <div
          className="nlh-review-badge"
          aria-label={`Reviewed on ${platformLabel}`}
          title={`Verified ${platformLabel} Review`}
        >
          {platform === "google" ? (
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
          ) : platform === "bbb" ? (
            <span className="nlh-bbb-pill" title="Verified on BBB">
              BBB
            </span>
          ) : (
            <span className="nlh-tt-pill" title="Verified on Thumbtack">
              T
            </span>
          )}
        </div>
      </div>

      <div className="nlh-review-stars-row">
        <StarRow rating={parseFloat(item.rating || "5")} color={starColor} />
        <span className="nlh-review-platform-tag">{platformLabel}</span>
      </div>

      <p className="nlh-review-text">{shownText}</p>
      {isLong && (
        <button
          type="button"
          className="nlh-review-readmore"
          onClick={() => setExpanded((p) => !p)}
          aria-expanded={expanded}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}

      {!compact && item.reply && (
        <div className="nlh-review-reply">
          <strong>Owner&apos;s reply:</strong> {item.reply}
        </div>
      )}
    </article>
  );
}

export default function ReviewsEmbed({
  kind,
  layout = "grid",
}: {
  kind: "thumbtack" | "google" | "bbb";
  layout?: "grid" | "carousel" | "marquee" | "block";
}) {
  const [showAll, setShowAll] = useState(false);

  if (kind === "bbb") {
    const rawBbb =
      ((siteData.reviews as Record<string, { items?: ReviewItem[] }>).bbb
        ?.items as ReviewItem[] | undefined) || [];
    const uniqueBbb = deduplicateReviews(
      rawBbb
        .filter((r) => parseFloat(r.rating || "5") >= 4)
        .map((item) => ({ item, platform: "bbb" as const }))
    ).map((x) => x.item);

    return (
      <div className="nlh-bbb-reviews-wrap">
        <div className="nlh-revp-cards-grid">
          {(showAll ? uniqueBbb : uniqueBbb.slice(0, 6)).map((item) => (
            <ReviewCard
              key={item.reviewId || item.id}
              item={item}
              platform="bbb"
              blockMode
            />
          ))}
        </div>
        {uniqueBbb.length > 6 && (
          <div className="nlh-revp-more-wrap">
            <button
              type="button"
              className="nlh-revp-more-btn"
              onClick={() => setShowAll((p) => !p)}
            >
              {showAll
                ? "Show Fewer BBB Reviews"
                : `Show All ${uniqueBbb.length} BBB Reviews (+${
                    uniqueBbb.length - 6
                  } More)`}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (kind === "thumbtack") {
    const ggItems = (siteData.reviews.google.items as ReviewItem[])
      .filter((r) => parseFloat(r.rating) >= 4)
      .map((item) => ({ item, platform: "google" as const }));
    const ttItems = (siteData.reviews.thumbtack.items as ReviewItem[])
      .filter((r) => parseFloat(r.rating) >= 4)
      .map((item) => ({ item, platform: "thumbtack" as const }));

    if (layout === "carousel" || layout === "marquee") {
      const uniqueTt = deduplicateReviews(ttItems);
      const uniqueGg = deduplicateReviews(ggItems);

      // Row 1 (Right → Left): Top 12 verified Thumbtack reviews
      const row1Base = uniqueTt.slice(0, 12);
      // Row 2 (Left → Right): Top 12 verified Google reviews (balanced speed & width)
      const row2Base = uniqueGg.slice(0, 12);

      return (
        <div className="nlh-rev-marquee-shell">
          <div
            className="nlh-rev-marquee-viewport"
            aria-label="Thumbtack Verified Reviews"
          >
            <div className="nlh-rev-marquee-fade-left" aria-hidden="true" />
            <div className="nlh-rev-marquee-fade-right" aria-hidden="true" />
            <div className="nlh-rev-marquee-track is-rtl">
              {row1Base.map(({ item, platform }) => (
                <div
                  key={`r1-a-${platform}-${item.reviewId || item.id}`}
                  className="nlh-rev-marquee-slide"
                >
                  <ReviewCard item={item} platform={platform} compact />
                </div>
              ))}
              {row1Base.map(({ item, platform }) => (
                <div
                  key={`r1-b-${platform}-${item.reviewId || item.id}`}
                  className="nlh-rev-marquee-slide"
                  aria-hidden="true"
                >
                  <ReviewCard item={item} platform={platform} compact />
                </div>
              ))}
            </div>
          </div>

          <div
            className="nlh-rev-marquee-viewport"
            aria-label="Google Verified Reviews"
          >
            <div className="nlh-rev-marquee-fade-left" aria-hidden="true" />
            <div className="nlh-rev-marquee-fade-right" aria-hidden="true" />
            <div className="nlh-rev-marquee-track is-ltr">
              {row2Base.map(({ item, platform }) => (
                <div
                  key={`r2-a-${platform}-${item.reviewId || item.id}`}
                  className="nlh-rev-marquee-slide"
                >
                  <ReviewCard item={item} platform={platform} compact />
                </div>
              ))}
              {row2Base.map(({ item, platform }) => (
                <div
                  key={`r2-b-${platform}-${item.reviewId || item.id}`}
                  className="nlh-rev-marquee-slide"
                  aria-hidden="true"
                >
                  <ReviewCard item={item} platform={platform} compact />
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    const uniqueThumbtack = deduplicateReviews(ttItems).map((x) => x.item);
    const shown = showAll ? uniqueThumbtack : uniqueThumbtack.slice(0, 6);

    return (
      <div className="nlh-revp-block-inner">
        <div className="nlh-revp-cards-grid">
          {shown.map((item) => (
            <ReviewCard
              key={item.reviewId || item.id}
              item={item}
              platform="thumbtack"
              blockMode
            />
          ))}
        </div>

        {uniqueThumbtack.length > 6 && (
          <div className="nlh-revp-more-wrap">
            <button
              type="button"
              className="nlh-revp-more-btn"
              onClick={() => setShowAll((p) => !p)}
            >
              {showAll
                ? "Show Fewer Thumbtack Reviews"
                : `Show All ${uniqueThumbtack.length} Thumbtack Reviews (+${
                    uniqueThumbtack.length - 6
                  } More)`}
            </button>
          </div>
        )}
      </div>
    );
  }

  // Google Reviews Block
  const googleItems = deduplicateReviews(
    (siteData.reviews.google.items as ReviewItem[])
      .filter((r) => parseFloat(r.rating || "5") >= 4)
      .map((item) => ({
        item,
        platform: "google" as const,
      }))
  ).map((x) => x.item);

  const shownGoogle = showAll ? googleItems : googleItems.slice(0, 6);

  return (
    <div className="nlh-revp-block-inner">
      <div className="nlh-revp-cards-grid">
        {shownGoogle.map((item) => (
          <ReviewCard
            key={item.reviewId || item.id}
            item={item}
            platform="google"
            blockMode
          />
        ))}
      </div>

      {googleItems.length > 6 && (
        <div className="nlh-revp-more-wrap">
          <button
            type="button"
            className="nlh-revp-more-btn"
            onClick={() => setShowAll((p) => !p)}
          >
            {showAll
              ? "Show Fewer Google Reviews"
              : `Show All ${googleItems.length} Google Reviews (+${
                  googleItems.length - 6
                } More)`}
          </button>
        </div>
      )}
    </div>
  );
}
