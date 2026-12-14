import React from 'react';
import { formatNumber } from '../../lib/engineering/format';
import { useScopeSnapshot } from '../engineering/shared/useScopedParameter';
import { renderMathText } from '../../lib/engineering/formatMath';

export interface MetricCardProps {
  label: string;
  value?: number | string;
  unit?: string;
  symbol?: string;
  baseline?: number;
  better?: 'higher' | 'lower' | 'neutral';
  significantFigures?: number;
  engineering?: boolean;
  description?: string;
  scopeId?: string;
  paramId?: string;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value: staticValue,
  unit = '',
  symbol,
  baseline,
  better = 'neutral',
  significantFigures = 4,
  engineering = false,
  description,
  scopeId,
  paramId,
  className = '',
}) => {
  const snapshot = useScopeSnapshot(scopeId);
  const dynamicValue = paramId ? snapshot[paramId] : undefined;

  const rawValue = dynamicValue !== undefined ? dynamicValue : staticValue;

  // Format value display
  let formattedValue = 'N/A';
  let numericValue: number | null = null;

  if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
    numericValue = rawValue;
    formattedValue = formatNumber(rawValue, {
      sigFigs: significantFigures,
      engineering,
      thousands: true,
    });
  } else if (typeof rawValue === 'string') {
    formattedValue = rawValue;
  }

  // Calculate delta percentage if baseline is provided
  let deltaPercent: number | null = null;
  let deltaDirection: 'positive' | 'negative' | 'zero' = 'zero';

  if (numericValue !== null && baseline !== undefined && baseline !== 0 && Number.isFinite(baseline)) {
    deltaPercent = ((numericValue - baseline) / Math.abs(baseline)) * 100;
    if (Math.abs(deltaPercent) < 0.05) {
      deltaDirection = 'zero';
    } else {
      deltaDirection = deltaPercent > 0 ? 'positive' : 'negative';
    }
  }

  // Determine delta color status
  let deltaStatus = 'neutral';
  if (deltaDirection !== 'zero') {
    if (better === 'higher') {
      deltaStatus = deltaDirection === 'positive' ? 'good' : 'bad';
    } else if (better === 'lower') {
      deltaStatus = deltaDirection === 'positive' ? 'bad' : 'good';
    }
  }

  return (
    <div className={`eng-metric-card ${className}`}>
      <div className="eng-metric-header">
        {symbol && <span className="eng-metric-symbol">{renderMathText(symbol)}</span>}
        <span className="eng-metric-label">{renderMathText(label)}</span>
      </div>

      <div className="eng-metric-body">
        <span className="eng-metric-val">{formattedValue}</span>
        {unit && unit !== '-' && <span className="eng-metric-unit">{renderMathText(unit)}</span>}
      </div>

      <div className="eng-metric-footer">
        {deltaPercent !== null && (
          <span
            className={`eng-metric-delta status-${deltaStatus}`}
            data-tooltip={`Reference Baseline: ${baseline} ${unit}`.trim()}
            data-tooltip-subtitle={deltaPercent > 0 ? `${deltaPercent.toFixed(1)}% higher than baseline` : `${Math.abs(deltaPercent).toFixed(1)}% lower than baseline`}
            data-tooltip-pos="top"
          >
            {deltaPercent > 0 ? '+' : ''}
            {deltaPercent.toFixed(1)}%
            <span className="eng-metric-delta-ref"> vs baseline</span>
          </span>
        )}
        {description && <span className="eng-metric-desc">{description}</span>}
      </div>
    </div>
  );
};

export default MetricCard;
