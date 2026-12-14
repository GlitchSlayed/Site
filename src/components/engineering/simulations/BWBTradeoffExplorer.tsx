// Blended-Wing-Body Aircraft: Aerodynamic Efficiency vs. Structural Mass
// Interactive demonstration built on the shared engineering visualization framework.
// All calculations live in the pure model layer (src/lib/engineering/models).
import { useState } from "react";
import type { EngineeringComparisonConfig, ComparisonRow } from '../../../lib/engineering/types';
import { getModel } from '../../../lib/engineering/registry';
import { useScopeSnapshot } from '../shared/useScopedParameter';
import { formatPercentageChange } from '../../../lib/engineering/format';
import type { PlotScenario } from '../../../lib/engineering/plots/registry';
import { ErrorBoundary } from '../shared/ErrorBoundary';
import { ParameterSet } from '../shared/ParameterSet';
import { PresetSelector } from '../shared/PresetSelector';
import { EquationExplorer } from '../equations/EquationExplorer';
import { ModelEngineeringPlot } from '../plots/ModelEngineeringPlot';
import { EngineeringComparison } from '../tables/EngineeringComparison';

const SCOPE_ID = 'bwb-tradeoff-explorer';
const MODEL_ID = 'aircraft.performance';

const LIFT_EQUATION = 'L=\\frac{1}{2}\\rho V^2 S C_L';

interface BWBTradeoffExplorerProps {
  className?: string;
}

export function BWBTradeoffExplorer({ className }: BWBTradeoffExplorerProps = {}) {
  const model = getModel(MODEL_ID);

  if (!model) {
    return (
      <div className="eng-demo eng-demo-error" role="alert" aria-live="polite">
        Engineering model not available: {MODEL_ID}
      </div>
    );
  }

  const [compareAllScenarios, setCompareAllScenarios] = useState(true);
  const inputs = useScopeSnapshot(SCOPE_ID);

  // Read live parameter values from scoped state.
  const liveInputs: Record<string, number> = {};
  for (const param of model.parameters) {
    liveInputs[param.id] = inputs[param.id] ?? param.defaultValue;
  }

  // Keep the reference geometry fixed and match the live flight conditions.
  const { rho, velocity } = liveInputs;
  const presets = model.presets!;
  const conventionalInputs = {...presets.conventional, rho, velocity};
  const scenarios: PlotScenario[] = [
    {id: 'live', label: 'Adjustable aircraft', inputs: liveInputs, color: '#ce5124'},
  ];
  if (compareAllScenarios) {
    scenarios.unshift(
      {id: 'conventional', label: 'Conventional', inputs: conventionalInputs, color: '#3886bb'},
      {id: 'bwbOptimistic', label: 'BWB +5%', inputs: {...presets.bwbOptimistic, rho, velocity}, color: '#398762'},
      {id: 'bwbPenalized', label: 'BWB +15%', inputs: {...presets.bwbPenalized, rho, velocity}, color: '#a479cf'},
    );
  }

  const conventional = model.compute(conventionalInputs);
  const adjustable = model.compute(liveInputs);

  const rows: ComparisonRow[] = [
    {
      id: 'structuralPenalty',
      label: 'Added mass',
      unit: '%',
      values: [0, liveInputs.structuralPenalty * 100],
    },
    {
      id: 'totalMass',
      label: 'Total mass',
      unit: 'kg',
      values: [conventional.totalMass.value, adjustable.totalMass.value],
      ...(formatPercentageChange(adjustable.totalMass.value, conventional.totalMass.value)
        ? { annotations: { 1: formatPercentageChange(adjustable.totalMass.value, conventional.totalMass.value)! } }
        : {}),
    },
    {
      id: 'weight',
      label: 'Weight',
      unit: 'kN',
      values: [conventional.weight.value / 1000, adjustable.weight.value / 1000],
      ...(formatPercentageChange(adjustable.weight.value, conventional.weight.value)
        ? { annotations: { 1: formatPercentageChange(adjustable.weight.value, conventional.weight.value)! } }
        : {}),
    },
    {
      id: 'cl',
      label: 'Lift coefficient $C_L$',
      unit: '-',
      values: [conventional.cl.value, adjustable.cl.value],
      ...(formatPercentageChange(adjustable.cl.value, conventional.cl.value)
        ? { annotations: { 1: formatPercentageChange(adjustable.cl.value, conventional.cl.value)! } }
        : {}),
    },
    {
      id: 'cd',
      label: 'Drag coefficient $C_D$',
      unit: '-',
      values: [conventional.cd.value, adjustable.cd.value],
      ...(formatPercentageChange(adjustable.cd.value, conventional.cd.value)
        ? { annotations: { 1: formatPercentageChange(adjustable.cd.value, conventional.cd.value)! } }
        : {}),
    },
    {
      id: 'ld',
      label: 'Lift-to-drag ratio $L/D$',
      unit: '-',
      values: [conventional.ld.value, adjustable.ld.value],
      highlight: true,
      ...(formatPercentageChange(adjustable.ld.value, conventional.ld.value)
        ? { annotations: { 1: formatPercentageChange(adjustable.ld.value, conventional.ld.value)! } }
        : {}),
    },
    {
      id: 'drag',
      label: 'Drag',
      unit: 'kN',
      values: [conventional.drag.value / 1000, adjustable.drag.value / 1000],
      ...(formatPercentageChange(adjustable.drag.value, conventional.drag.value)
        ? { annotations: { 1: formatPercentageChange(adjustable.drag.value, conventional.drag.value)! } }
        : {}),
    },
    {
      id: 'thrust',
      label: 'Thrust required',
      unit: 'kN',
      values: [conventional.thrust.value / 1000, adjustable.thrust.value / 1000],
      ...(formatPercentageChange(adjustable.thrust.value, conventional.thrust.value)
        ? { annotations: { 1: formatPercentageChange(adjustable.thrust.value, conventional.thrust.value)! } }
        : {}),
    },
  ];

  const comparisonConfig: EngineeringComparisonConfig = {
    title: 'Conventional reference vs. adjustable aircraft',
    configurations: [
      { id: 'conventional', label: 'Conventional baseline', color: '#99999f' },
      { id: 'adjustable', label: 'Adjustable aircraft', color: '#ff603b' },
    ],
    rows,
    referenceConfigId: 'conventional',
    sortable: true,
    notes: [
      {
        rowId: 'ld',
        title: 'Lift-to-drag ratio',
        body: 'A higher lift-to-drag ratio reduces the thrust needed for a given lift. A heavier aircraft needs more lift, so compare the thrust values as well.',
      },
      {
        rowId: 'structuralPenalty',
        title: 'Structural-mass penalty',
        body: 'The structural mass penalty is an explicit, adjustable assumption. It is illustrative and is not a validated BWB structural prediction. At fixed speed, area and density, more mass requires more lift and increases induced drag. L/D can rise or fall with the operating point.',
      },
    ],
  };

  const [activeVizTab, setActiveVizTab] = useState<'all' | 'dragPolar' | 'ldVsSpeed' | 'thrustVsSpeed' | 'ldVsMassPenalty'>('ldVsSpeed');

  return (
    <section className={`eng-demo bwB-tradeoff-explorer ${className || ''}`} aria-label="BWB aerodynamic efficiency vs structural mass explorer">
      <header className="eng-demo-header">
        <div className="eng-demo-badge">
          <span className="eng-demo-badge-dot" aria-hidden="true"></span>
          <span className="eng-demo-badge-text">Interactive Aerodynamic Model</span>
        </div>
        <p className="eng-demo-purpose">
          Pick an aircraft, then change its span or mass. The reference aircraft shares your speed
          and air density. The mass penalty is a fraction of base mass, so 0.05 adds 5%.
        </p>
      </header>

      <div className="eng-demo-controls">
        <div className="eng-demo-preset">
          <div className="eng-demo-preset-selector">
            <ErrorBoundary fallback={<div>Configuration failed to load</div>}>
              <PresetSelector model={model} scopeId={SCOPE_ID} label="Configuration" />
            </ErrorBoundary>
          </div>
        </div>
        <div className="eng-demo-parameters-section">
          <h3 className="eng-parameters-label">Aircraft parameters</h3>
          <div className="eng-parameter-grid">
            <ErrorBoundary fallback={<div>Parameters failed to load</div>}>
              <ParameterSet model={model} scopeId={SCOPE_ID} />
            </ErrorBoundary>
          </div>
        </div>
      </div>

      <dl className="flight-readout">
        <div><dt>Aspect ratio</dt><dd>{(liveInputs.span ** 2 / liveInputs.area).toFixed(2)}</dd></div>
        <div><dt>Lift / drag</dt><dd>{adjustable.ld.value.toFixed(2)}</dd></div>
        <div><dt>Thrust</dt><dd>{(adjustable.thrust.value / 1000).toFixed(2)} kN</dd></div>
      </dl>
      <div className="eng-demo-equations">
        <ErrorBoundary fallback={<div>Equation explorer failed to load</div>}>
          <EquationExplorer
            modelId={MODEL_ID}
            equation={LIFT_EQUATION}
            scopeId={SCOPE_ID}
            resultOutputId="lift"
            resultLabel="Lift (steady level flight)"
            displayUnit="kN"
            significantFigures={4}
            showParameters={false}
          />
        </ErrorBoundary>
      </div>

      <div className="eng-demo-viz-header">
        <div className="eng-demo-viz-tabs" role="group" aria-label="Select plot view">
          {[
            { id: 'all', label: 'All 4 Plots' },
            { id: 'dragPolar', label: 'Drag Polar' },
            { id: 'ldVsSpeed', label: 'L/D vs Airspeed' },
            { id: 'thrustVsSpeed', label: 'Thrust Required' },
            { id: 'ldVsMassPenalty', label: 'Mass Sensitivity' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`eng-demo-viz-tab ${activeVizTab === tab.id ? 'eng-demo-viz-tab-active' : ''}`}
              onClick={() => setActiveVizTab(tab.id as any)}
              aria-pressed={activeVizTab === tab.id}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="eng-demo-scenario-toggle">
          <button
            type="button"
            className={`eng-demo-scenario-btn ${compareAllScenarios ? 'eng-demo-scenario-btn-active' : ''}`}
            onClick={() => setCompareAllScenarios(!compareAllScenarios)}
            aria-pressed={compareAllScenarios}
            data-tooltip="Multi-Scenario Overlay"
            data-tooltip-subtitle="Compare all 3 benchmark configurations simultaneously on the graph"
            data-tooltip-pos="top"
          >
            <span className="eng-demo-scenario-indicator" aria-hidden="true">
              {compareAllScenarios ? '✓ ' : '+ '}
            </span>
            {compareAllScenarios ? 'Hide reference curves' : 'Show reference curves'}
          </button>
        </div>
      </div>

      <p className="eng-demo-purpose">Each graph varies its horizontal quantity independently of the slider. Identical curves overlap. The two BWB presets differ only in added mass, so they share a drag polar and a mass sweep.</p>
      <div className="eng-demo-visualizations">
        {(activeVizTab === 'all' || activeVizTab === 'dragPolar') && (
          <ErrorBoundary fallback={<div>Drag polar plot failed to load</div>}>
            <ModelEngineeringPlot
              modelId={MODEL_ID}
              plotPresetId="aircraft.dragPolar"
              scopeId={SCOPE_ID}
              scenarios={scenarios}
              height={420}
              inspectable
              inspectorMetrics={[
                { id: 'cl', label: 'Lift coefficient', unit: '-', significantFigures: 4 },
                { id: 'cd', label: 'Drag coefficient', unit: '-', significantFigures: 4 },
                { id: 'k', label: 'Induced factor k', unit: '-', significantFigures: 4 },
              ]}
            />
          </ErrorBoundary>
        )}
        {(activeVizTab === 'all' || activeVizTab === 'ldVsSpeed') && (
          <ErrorBoundary fallback={<div>L/D vs airspeed plot failed to load</div>}>
            <ModelEngineeringPlot
              modelId={MODEL_ID}
              plotPresetId="aircraft.ldVsSpeed"
              scopeId={SCOPE_ID}
              scenarios={scenarios}
              height={420}
              inspectable
              inspectorMetrics={[
                { id: 'velocity', label: 'Airspeed V', unit: 'm/s', significantFigures: 3 },
                { id: 'cl', label: 'Lift coefficient $C_L$', unit: '-', significantFigures: 4 },
                { id: 'cd', label: 'Drag coefficient $C_D$', unit: '-', significantFigures: 4 },
                { id: 'ld', label: 'Lift-to-drag $L/D$', unit: '-', significantFigures: 3 },
                { id: 'thrust', label: 'Thrust required', unit: 'N', significantFigures: 4 },
              ]}
            />
          </ErrorBoundary>
        )}
        {(activeVizTab === 'all' || activeVizTab === 'thrustVsSpeed') && (
          <ErrorBoundary fallback={<div>Thrust vs airspeed plot failed to load</div>}>
            <ModelEngineeringPlot
              modelId={MODEL_ID}
              plotPresetId="aircraft.thrustVsSpeed"
              scopeId={SCOPE_ID}
              scenarios={scenarios}
              height={420}
              inspectable
              inspectorMetrics={[
                { id: 'velocity', label: 'Airspeed V', unit: 'm/s', significantFigures: 3 },
                { id: 'cl', label: 'Lift coefficient $C_L$', unit: '-', significantFigures: 4 },
                { id: 'cd', label: 'Drag coefficient $C_D$', unit: '-', significantFigures: 4 },
                { id: 'ld', label: 'Lift-to-drag $L/D$', unit: '-', significantFigures: 3 },
                { id: 'thrust', label: 'Thrust required', unit: 'N', significantFigures: 4 },
              ]}
            />
          </ErrorBoundary>
        )}
        {(activeVizTab === 'all' || activeVizTab === 'ldVsMassPenalty') && (
          <ErrorBoundary fallback={<div>L/D vs mass penalty plot failed to load</div>}>
            <ModelEngineeringPlot
              modelId={MODEL_ID}
              plotPresetId="aircraft.ldVsMassPenalty"
              scopeId={SCOPE_ID}
              scenarios={scenarios}
              height={420}
              inspectable
              inspectorMetrics={[
                { id: 'structuralPenalty', label: 'Structural penalty Δm/m', unit: '-', significantFigures: 3 },
                { id: 'cl', label: 'Lift coefficient $C_L$', unit: '-', significantFigures: 4 },
                { id: 'cd', label: 'Drag coefficient $C_D$', unit: '-', significantFigures: 4 },
                { id: 'ld', label: 'Lift-to-drag $L/D$', unit: '-', significantFigures: 3 },
                { id: 'thrust', label: 'Thrust required', unit: 'N', significantFigures: 4 },
              ]}
            />
          </ErrorBoundary>
        )}
      </div>

      <div className="eng-demo-comparison">
        <ErrorBoundary fallback={<div>Comparison table failed to load</div>}>
          <EngineeringComparison config={comparisonConfig} />
        </ErrorBoundary>
      </div>

      <div className="eng-demo-assumptions">
        <h3>Assumptions and limitations</h3>
        <ul>
          <li>Steady, level flight: lift equals weight and thrust equals drag.</li>
          <li>The drag polar is parabolic. Aspect ratio comes from span squared divided by reference area.</li>
          <li>Constant air density over the flight segment.</li>
          <li>The model omits stall and compressibility. Some plotted points may be outside the flight envelope.</li>
          <li><strong>The structural-mass penalty is illustrative.</strong> It is an explicit adjustable assumption, not a validated BWB structural prediction, and does not by itself prove BWB superiority or inferiority in any regime.</li>
          <li>Results are analytical sensitivity estimates, not experimental data or certified aircraft performance.</li>
        </ul>
      </div>
    </section>
  );
}
