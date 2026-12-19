import React from 'react';
import { Check, Plus } from 'lucide-react';

export const ATSScoreGauge = ({ score = 85, size = 120, strokeWidth = 8, showLabel = true, showFraction = true }) => {
  const isFull = score >= 100;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let gapLength = 0;
  let strokeLength = circumference;
  let gapAngle = 0;

  if (!isFull) {
    const missingPoints = 100 - Math.max(0, Math.min(99.9, score));
    const visualGap = Math.max(12, (missingPoints / 100) * circumference + 4);
    gapLength = Math.min(circumference - strokeWidth * 2, visualGap + strokeWidth);
    strokeLength = Math.max(0, circumference - gapLength);
    gapAngle = (gapLength / circumference) * 360;
  }

  const rotation = isFull ? -90 : -90 + gapAngle / 2;

  const getColor = () => {
    if (score >= 80) return '#15803D';
    if (score >= 60) return '#B45309';
    return '#B91C1C';
  };

  const color = getColor();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg
          width={size}
          height={size}
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(17, 24, 39, 0.08)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {isFull ? (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={color}
              strokeWidth={strokeWidth}
              fill="transparent"
            />
          ) : (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={color}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={`${strokeLength} ${circumference}`}
              strokeDashoffset={0}
              strokeLinecap="round"
              style={{ transition: 'stroke-dasharray 360ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          )}
        </svg>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 1
          }}
        >
          <span
            className="mono-num"
            style={{
              fontSize: `${Math.round(size * 0.28)}px`,
              fontWeight: 500,
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em'
            }}
          >
            {score}
          </span>
          {showFraction && (
            <span
              className="mono-num"
              style={{
                fontSize: `${Math.max(11, Math.round(size * 0.11))}px`,
                color: 'var(--text-muted)',
                fontWeight: 400,
                marginTop: '4px'
              }}
            >
              / 100
            </span>
          )}
        </div>
      </div>

      {showLabel && (
        <span
          style={{
            marginTop: '8px',
            fontSize: '12px',
            fontWeight: 500,
            color
          }}
        >
          {score >= 80 ? 'ATS ready' : score >= 60 ? 'Moderate match' : 'Needs revision'}
        </span>
      )}
    </div>
  );
};

export const KeywordMatcher = ({ foundKeywords = [], missingKeywords = [] }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
            Detected keywords
          </span>
          <span className="mono-num" style={{ fontSize: '12px', color: 'var(--color-success)' }}>
            {foundKeywords.length} matched
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {foundKeywords.map((kw, i) => (
            <span
              key={i}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '12px',
                fontWeight: 500,
                background: 'var(--color-bg-success)',
                color: 'var(--color-success)',
                border: '1px solid rgba(21, 128, 61, 0.18)',
                padding: '4px 8px',
                borderRadius: 'var(--radius-sm)'
              }}
            >
              <Check size={12} strokeWidth={1.5} />
              <span>{kw}</span>
            </span>
          ))}
        </div>
      </div>

      {missingKeywords.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
              Missing keywords
            </span>
            <span className="mono-num" style={{ fontSize: '12px', color: 'var(--color-warning)' }}>
              {missingKeywords.length} suggested
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {missingKeywords.map((kw, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                  fontWeight: 500,
                  background: 'var(--color-bg-warning)',
                  color: 'var(--color-warning)',
                  border: '1px solid rgba(180, 83, 9, 0.18)',
                  padding: '4px 8px',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                <Plus size={12} strokeWidth={1.5} />
                <span>{kw}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
