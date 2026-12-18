import React from "react";

export default function ScriptureBand() {
  return (
    <section
      className="nlh-verse-band"
      aria-label="Our Guiding Scripture — Colossians 3:23"
    >
      <div className="nlh-verse-band-inner">
        <div className="nlh-verse-band-badge">
          <span className="nlh-verse-band-dot" aria-hidden="true" />
          <span>Our Standard · Honor · Respect · Integrity</span>
        </div>

        <blockquote className="nlh-verse-band-quote">
          &ldquo;Whatever you do, work at it with all your heart, as working for
          the Lord, not for human masters.&rdquo;
        </blockquote>

        <div className="nlh-verse-band-ref">
          <span className="nlh-verse-band-line" aria-hidden="true" />
          <cite>Colossians 3:23 (NIV)</cite>
          <span className="nlh-verse-band-line" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
