import { useEffect, useMemo, useState } from 'react';
import Plot from 'react-plotly.js';

const riskThreshold = {
  high: 20,
  medium: 10
};

const patients = [
  {
    id: 'RS-1021',
    facility: 'City Kidney Care',
    accessType: 'CVC',
    name: 'Ravi Menon',
    age: 68,
    sex: 'M',
    vintage: 34,
    diagnosis: 'Diabetic nephropathy',
    schedule: 'Mon/Wed/Fri - 4h',
    risk30: 16,
    hospitalRisk30: 26,
    risk90: 24,
    risk1y: 38,
    inflammation: 72,
    delta: 4.2,
    alerts: 3,
    topRiskFactor: 'Fluid overload',
    actionRequired: 'Urgent review',
    phenotype: ['Age 65+', 'DM+', 'CVC', 'CHF', 'Albumin low'],
    mediators: [
      { name: 'Fluid overload', value: 78 },
      { name: 'Inadequate dialysis', value: 62 },
      { name: 'Access failure risk', value: 67 },
      { name: 'Hemodynamic instability', value: 58 },
      { name: 'Malnutrition', value: 52 },
      { name: 'Infection risk', value: 48 }
    ],
    trend12w: [14, 13, 15, 14, 16, 17, 18, 20, 21, 22, 23, 24],
    recommendations: [
      { action: 'Reduce target dry weight by 0.5 kg', mediator: 'Fluid overload', delta: -3.2, feasibility: 'Moderate', urgency: 'Urgent' },
      { action: 'Increase session time to 4h 15m', mediator: 'Inadequacy', delta: -2.8, feasibility: 'Easy', urgency: 'High' },
      { action: 'Schedule access flow evaluation', mediator: 'Access failure', delta: -2.1, feasibility: 'Moderate', urgency: 'High' },
      { action: 'Lower UF rate ceiling to 10 mL/kg/hr', mediator: 'Hemodynamic', delta: -1.9, feasibility: 'Easy', urgency: 'Routine' },
      { action: 'Add nutrition consult this week', mediator: 'Malnutrition', delta: -1.3, feasibility: 'Easy', urgency: 'Routine' }
    ]
  },
  {
    id: 'RS-1099',
    facility: 'Metro Renal Center',
    accessType: 'AVF',
    name: 'Anita Das',
    age: 55,
    sex: 'F',
    vintage: 16,
    diagnosis: 'HTN nephropathy',
    schedule: 'Tue/Thu/Sat - 4h',
    risk30: 9,
    hospitalRisk30: 15,
    risk90: 13,
    risk1y: 21,
    inflammation: 41,
    delta: 1.3,
    alerts: 1,
    topRiskFactor: 'Inadequacy',
    actionRequired: 'Review dose delivery',
    phenotype: ['HTN+', 'AVF', 'Vintage < 24m', 'Missed sessions'],
    mediators: [
      { name: 'Fluid overload', value: 41 },
      { name: 'Inadequate dialysis', value: 59 },
      { name: 'Access failure risk', value: 22 },
      { name: 'Hemodynamic instability', value: 26 },
      { name: 'Malnutrition', value: 20 },
      { name: 'Infection risk', value: 18 }
    ],
    trend12w: [10, 9, 11, 10, 10, 11, 12, 11, 12, 13, 13, 13],
    recommendations: []
  },
  {
    id: 'RS-1178',
    facility: 'City Kidney Care',
    accessType: 'AVF',
    name: 'Hari Prakash',
    age: 46,
    sex: 'M',
    vintage: 52,
    diagnosis: 'Chronic glomerulonephritis',
    schedule: 'Mon/Wed/Fri - 4h',
    risk30: 6,
    hospitalRisk30: 9,
    risk90: 8,
    risk1y: 12,
    inflammation: 22,
    delta: -0.7,
    alerts: 0,
    topRiskFactor: 'Stable',
    actionRequired: 'Continue plan',
    phenotype: ['AVF', 'No recent admission', 'Stable BP'],
    mediators: [
      { name: 'Fluid overload', value: 21 },
      { name: 'Inadequate dialysis', value: 19 },
      { name: 'Access failure risk', value: 16 },
      { name: 'Hemodynamic instability', value: 12 },
      { name: 'Malnutrition', value: 14 },
      { name: 'Infection risk', value: 10 }
    ],
    trend12w: [9, 9, 8, 8, 9, 8, 8, 8, 8, 8, 8, 8],
    recommendations: []
  },
  {
    id: 'RS-1212',
    facility: 'South Dialysis Unit',
    accessType: 'CVC',
    name: 'Shreya Nair',
    age: 72,
    sex: 'F',
    vintage: 41,
    diagnosis: 'Diabetic nephropathy',
    schedule: 'Tue/Thu/Sat - 4h',
    risk30: 22,
    hospitalRisk30: 34,
    risk90: 29,
    risk1y: 44,
    inflammation: 78,
    delta: 5.7,
    alerts: 4,
    topRiskFactor: 'Access issues',
    actionRequired: 'Escalate to nephrologist',
    phenotype: ['Age 70+', 'DM+', 'CVC', 'Recent hospitalization'],
    mediators: [
      { name: 'Fluid overload', value: 63 },
      { name: 'Inadequate dialysis', value: 71 },
      { name: 'Access failure risk', value: 79 },
      { name: 'Hemodynamic instability', value: 51 },
      { name: 'Malnutrition', value: 46 },
      { name: 'Infection risk', value: 62 }
    ],
    trend12w: [18, 19, 18, 20, 21, 20, 22, 24, 25, 27, 28, 29],
    recommendations: []
  }
];

const tabs = ['Overview', 'Session Data', 'Adequacy', 'Access', 'Labs & Meds', 'Events & Tasks', 'Data Quality'];
const copilotLevers = [
  'UF cap',
  'Cool dialysate',
  'Extra session',
  'Dialysate K 2K',
  'Adherence outreach',
  'Extend time',
  'Sodium profiling',
  'Access surveillance',
  'K binder adherence',
  'Nutrition plan',
  'CVC exit plan'
];

function riskClass(value) {
  if (value > riskThreshold.high) return 'risk-high';
  if (value >= riskThreshold.medium) return 'risk-medium';
  return 'risk-low';
}

function getFacility(patient) {
  return patient.facility || 'Unknown Facility';
}

function getAccessType(patient) {
  if (patient.accessType) return patient.accessType;
  if (patient.phenotype?.some((p) => p.includes('CVC'))) return 'CVC';
  if (patient.phenotype?.some((p) => p.includes('AVG'))) return 'AVG';
  return 'AVF';
}

function getHospitalRisk30(patient) {
  if (typeof patient.hospitalRisk30 === 'number') return patient.hospitalRisk30;
  return Math.min(100, Math.round(patient.risk30 * 1.4));
}

function getInflammation(patient) {
  if (typeof patient.inflammation === 'number') return patient.inflammation;
  const infection = patient.mediators?.find((m) => m.name === 'Infection risk')?.value ?? 20;
  const malnutrition = patient.mediators?.find((m) => m.name === 'Malnutrition')?.value ?? 20;
  return Math.round((infection + malnutrition) / 2);
}

function App() {
  const [selectedId, setSelectedId] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [alertsOnly, setAlertsOnly] = useState(false);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [selectedAccessTypes, setSelectedAccessTypes] = useState([]);
  const [minMortality90, setMinMortality90] = useState(0);
  const [topN, setTopN] = useState(patients.length);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const facilityOptions = useMemo(() => [...new Set(patients.map((p) => getFacility(p)))], []);
  const accessTypeOptions = useMemo(() => [...new Set(patients.map((p) => getAccessType(p)))], []);

  const selectedPatient = useMemo(() => patients.find((p) => p.id === selectedId), [selectedId]);

  const filteredPatients = useMemo(() => {
    return patients
      .filter((p) => {
        if (riskFilter === 'high') return p.risk90 > 20;
        if (riskFilter === 'medium') return p.risk90 >= 10 && p.risk90 <= 20;
        if (riskFilter === 'low') return p.risk90 < 10;
        return true;
      })
      .filter((p) => p.risk90 >= minMortality90)
      .filter((p) => (selectedFacilities.length > 0 ? selectedFacilities.includes(getFacility(p)) : true))
      .filter((p) => (selectedAccessTypes.length > 0 ? selectedAccessTypes.includes(getAccessType(p)) : true))
      .filter((p) => (alertsOnly ? p.alerts > 0 : true))
      .sort((a, b) => b.risk90 - a.risk90);
  }, [riskFilter, alertsOnly, minMortality90, selectedFacilities, selectedAccessTypes]);

  const visiblePatients = useMemo(() => filteredPatients.slice(0, topN), [filteredPatients, topN]);

  const highRiskCount = patients.filter((p) => p.risk90 > 20).length;
  const urgentCount = patients.filter((p) => p.alerts >= 3).length;
  const avgRisk90 = (patients.reduce((sum, p) => sum + p.risk90, 0) / patients.length).toFixed(1);

  const riskMixSeries = useMemo(() => {
    return {
      mortality90: filteredPatients.map((p) => p.risk90),
      hospitalization30: filteredPatients.map((p) => getHospitalRisk30(p)),
      inflammation: filteredPatients.map((p) => getInflammation(p))
    };
  }, [filteredPatients]);

  function toggleMultiValue(value, selectedValues, setValues) {
    setValues((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  if (selectedPatient) {
    return <PatientDeepDive patient={selectedPatient} onBack={() => setSelectedId('')} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">RenalSim HD Command Center</p>
          <h1>Renal care facility</h1>
        </div>
        <div className="clock-block">
          <p>Last refresh</p>
          <strong>{now.toLocaleString()}</strong>
        </div>
      </header>

      <section className="kpi-grid">
        <KpiCard label="Active Patients" value={String(patients.length)} detail="Real-time census" />
        <KpiCard label="High Risk Patients" value={String(highRiskCount)} detail="90d mortality > 20%" tone="danger" />
        <KpiCard label="Avg 90d Mortality" value={`${avgRisk90}%`} detail="Cohort baseline" tone="warning" />
        <KpiCard label="Urgent Review" value={String(urgentCount)} detail="3+ active alerts" tone="info" />
      </section>

      <section className="cockpit-split">
        <section className="toolbar-card filter-panel">
          <h3 className="section-title">Facility Filter Section</h3>
          <div className="filter-layout">
            <div className="filter-block">
              <p className="filter-label">Facility (multiselect)</p>
              <div className="filter-row">
                {facilityOptions.map((facility) => (
                  <button
                    key={facility}
                    className={selectedFacilities.includes(facility) ? 'chip chip-active' : 'chip'}
                    onClick={() => toggleMultiValue(facility, selectedFacilities, setSelectedFacilities)}
                  >
                    {facility}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-block">
              <p className="filter-label">Access type (multiselect)</p>
              <div className="filter-row">
                {accessTypeOptions.map((accessType) => (
                  <button
                    key={accessType}
                    className={selectedAccessTypes.includes(accessType) ? 'chip chip-active' : 'chip'}
                    onClick={() => toggleMultiValue(accessType, selectedAccessTypes, setSelectedAccessTypes)}
                  >
                    {accessType}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-inline-row">
              <div className="filter-block">
                <p className="filter-label">Minimum mortality threshold (90d): {minMortality90}%</p>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={minMortality90}
                  onChange={(e) => setMinMortality90(Number(e.target.value))}
                />
              </div>

              <div className="filter-block">
                <p className="filter-label">Top N patients to display: {topN}</p>
                <input
                  type="range"
                  min={1}
                  max={patients.length}
                  value={topN}
                  onChange={(e) => setTopN(Number(e.target.value))}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="panel-card graph-panel">
          <h3>Risk Mix Graph</h3>
          <div className="graph-plot-wrap">
            <Plot
              data={[
                {
                  x: riskMixSeries.mortality90,
                  type: 'histogram',
                  name: '90-day mortality risk',
                  opacity: 0.65,
                  xbins: { start: 0, end: 100, size: 5 },
                  marker: { color: '#ff5c61', line: { color: 'rgba(255,255,255,0.25)', width: 1 } },
                  hovertemplate: 'Mortality 90d: %{x}%<br>Count: %{y}<extra></extra>'
                },
                {
                  x: riskMixSeries.hospitalization30,
                  type: 'histogram',
                  name: '30-day hospitalization risk',
                  opacity: 0.65,
                  xbins: { start: 0, end: 100, size: 5 },
                  marker: { color: '#39a0ff', line: { color: 'rgba(255,255,255,0.25)', width: 1 } },
                  hovertemplate: 'Hospitalization 30d: %{x}%<br>Count: %{y}<extra></extra>'
                },
                {
                  x: riskMixSeries.inflammation,
                  type: 'histogram',
                  name: 'Inflammation level',
                  opacity: 0.65,
                  xbins: { start: 0, end: 100, size: 5 },
                  marker: { color: '#f4c14b', line: { color: 'rgba(255,255,255,0.25)', width: 1 } },
                  hovertemplate: 'Inflammation: %{x}<br>Count: %{y}<extra></extra>'
                }
              ]}
              layout={{
                barmode: 'overlay',
                bargap: 0.04,
                paper_bgcolor: 'rgba(0,0,0,0)',
                plot_bgcolor: 'rgba(7,14,26,0.52)',
                font: { color: '#e9eef7', size: 11 },
                margin: { l: 42, r: 12, t: 54, b: 42 },
                xaxis: {
                  title: 'Risk score / level',
                  range: [0, 100],
                  tick0: 0,
                  dtick: 10,
                  gridcolor: 'rgba(255,255,255,0.1)',
                  zerolinecolor: 'rgba(255,255,255,0.18)'
                },
                yaxis: {
                  title: 'Patient count',
                  rangemode: 'tozero',
                  gridcolor: 'rgba(255,255,255,0.1)',
                  zerolinecolor: 'rgba(255,255,255,0.18)'
                },
                legend: {
                  orientation: 'h',
                  y: 1.02,
                  yanchor: 'bottom',
                  x: 0,
                  xanchor: 'left',
                  font: { size: 10 },
                  bgcolor: 'rgba(0,0,0,0)'
                },
                shapes: [
                  { type: 'rect', xref: 'x', yref: 'paper', x0: 0, x1: 10, y0: 0, y1: 1, fillcolor: 'rgba(35,209,139,0.08)', line: { width: 0 } },
                  { type: 'rect', xref: 'x', yref: 'paper', x0: 10, x1: 20, y0: 0, y1: 1, fillcolor: 'rgba(255,176,32,0.08)', line: { width: 0 } },
                  { type: 'rect', xref: 'x', yref: 'paper', x0: 20, x1: 100, y0: 0, y1: 1, fillcolor: 'rgba(255,77,79,0.06)', line: { width: 0 } }
                ]
              }}
              config={{ displayModeBar: false, responsive: true }}
              useResizeHandler
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </section>
      </section>

      <section className="toolbar-card quick-filter-full">
        <h3 className="section-title">Risk Quick Filters</h3>
        <div className="filter-row">
          <button className={riskFilter === 'all' ? 'chip chip-active' : 'chip'} onClick={() => setRiskFilter('all')}>All Risks</button>
          <button className={riskFilter === 'high' ? 'chip chip-active chip-danger' : 'chip'} onClick={() => setRiskFilter('high')}>High Risk</button>
          <button className={riskFilter === 'medium' ? 'chip chip-active chip-warning' : 'chip'} onClick={() => setRiskFilter('medium')}>Medium Risk</button>
          <button className={riskFilter === 'low' ? 'chip chip-active chip-success' : 'chip'} onClick={() => setRiskFilter('low')}>Low Risk</button>
          <button className={alertsOnly ? 'chip chip-active' : 'chip'} onClick={() => setAlertsOnly((v) => !v)}>
            Alerts Only ({patients.filter((p) => p.alerts > 0).length})
          </button>
        </div>
      </section>

      <section className="table-card">
        <div className="table-head table-grid">
          <span>ID</span>
          <span>Facility</span>
          <span>Access</span>
          <span>Name</span>
          <span>Risk</span>
          <span>30d</span>
          <span>Hosp 30d</span>
          <span>90d</span>
          <span>1y</span>
          <span>Inflammation</span>
          <span>Alerts</span>
          <span>Top Risk Factor</span>
          <span>Action</span>
        </div>
        {visiblePatients.map((patient) => (
          <button key={patient.id} className="table-row table-grid" onClick={() => setSelectedId(patient.id)}>
            <span className="mono">{patient.id}</span>
            <span>{getFacility(patient)}</span>
            <span>{getAccessType(patient)}</span>
            <span>{patient.name}</span>
            <span><RiskBadge value={patient.risk90} /></span>
            <span className={riskClass(patient.risk30)}>{patient.risk30}%</span>
            <span className={riskClass(getHospitalRisk30(patient))}>{getHospitalRisk30(patient)}%</span>
            <span className={riskClass(patient.risk90)}>{patient.risk90}%</span>
            <span className={riskClass(patient.risk1y)}>{patient.risk1y}%</span>
            <span className={riskClass(getInflammation(patient))}>{getInflammation(patient)}</span>
            <span>{patient.alerts > 0 ? `${patient.alerts} active` : 'None'}</span>
            <span>{patient.topRiskFactor}</span>
            <span>{patient.actionRequired}</span>
          </button>
        ))}
      </section>
    </div>
  );
}

function PatientDeepDive({ patient, onBack }) {
  const [tab, setTab] = useState('Overview');
  const [now, setNow] = useState(new Date());
  const [levers, setLevers] = useState({
    'UF cap': true,
    'Cool dialysate': false,
    'Extra session': false,
    'Dialysate K 2K': false,
    'Adherence outreach': true,
    'Extend time': false,
    'Sodium profiling': false,
    'Access surveillance': true,
    'K binder adherence': false,
    'Nutrition plan': false,
    'CVC exit plan': false
  });
  const defaultScenario = {
    dryWeight: -0.5,
    sessionTime: 240,
    bfr: 320,
    dialysateK: 2,
    selected: [0, 1]
  };
  const [scenario, setScenario] = useState({
    ...defaultScenario
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const simulated = useMemo(() => {
    const interventionImpact = scenario.selected.length * 1.2;
    const dryWeightImpact = Math.max(0, Math.abs(scenario.dryWeight) * 0.8);
    const timeImpact = Math.max(0, (scenario.sessionTime - 240) / 30);
    const bfrImpact = Math.max(0, (scenario.bfr - 300) / 50);
    const total = interventionImpact + dryWeightImpact + timeImpact + bfrImpact;

    return {
      risk30: Math.max(2, (patient.risk30 - total).toFixed(1)),
      risk90: Math.max(3, (patient.risk90 - total * 1.4).toFixed(1)),
      risk1y: Math.max(5, (patient.risk1y - total * 1.8).toFixed(1))
    };
  }, [patient, scenario]);

  return (
    <div className="app-shell">
      <header className="topbar deepdive-head">
        <div>
          <button className="link-btn" onClick={onBack}>Back to cockpit</button>
          <h1>{patient.name}</h1>
          <p className="subline">{patient.id} | {patient.age}y {patient.sex} | Vintage {patient.vintage}m | {patient.schedule}</p>
        </div>
        <div className="clock-block">
          <p>Last updated</p>
          <strong>{now.toLocaleString()}</strong>
        </div>
      </header>

      <section className="deepdive-persistent">
        <div className="chips-wrap persistent-chip-row">
          <span className="chip inline-chip">{patient.id}</span>
          <span className="chip inline-chip">Age {patient.age}</span>
          <span className="chip inline-chip">{patient.schedule}</span>
          {patient.phenotype.slice(0, 6).map((chip) => <span key={chip} className="chip inline-chip">{chip}</span>)}
        </div>

        <h2 className="copilot-title">Copilot levers (counterfactual controls)</h2>
        <div className="lever-grid">
          {copilotLevers.map((lever) => (
            <label key={lever} className="lever-item">
              <input
                type="checkbox"
                checked={Boolean(levers[lever])}
                onChange={(e) => setLevers((prev) => ({ ...prev, [lever]: e.target.checked }))}
              />
              <span>{lever}</span>
            </label>
          ))}
        </div>
        <p className="lever-note">Deltas below reflect directional, causal-inspired effects on mediators and risk.</p>
      </section>

      <nav className="tabs" aria-label="Patient data tabs">
        {tabs.map((item) => (
          <button key={item} className={tab === item ? 'tab tab-active' : 'tab'} onClick={() => setTab(item)}>{item}</button>
        ))}
      </nav>

      {tab === 'Overview' && (
        <div className="deepdive-grid">
          <section className="kpi-grid">
            <KpiCard label="30 Day Mortality" value={`${patient.risk30}%`} detail={`delta ${patient.delta > 0 ? '+' : ''}${patient.delta}%`} tone={riskClass(patient.risk30)} />
            <KpiCard label="90 Day Mortality" value={`${patient.risk90}%`} detail="Primary triage signal" tone={riskClass(patient.risk90)} />
            <KpiCard label="1 Year Mortality" value={`${patient.risk1y}%`} detail="Long-term risk" tone={riskClass(patient.risk1y)} />
          </section>

          <div className="overview-2col">
            <Card title="Active Causal Pathways">
              <div className="causal-layout">
                <div>
                  <p className="muted">Phenotype</p>
                  <div className="node-list">
                    {patient.phenotype.slice(0, 4).map((tag) => <div key={tag} className="node node-x">{tag}</div>)}
                  </div>
                </div>
                <div>
                  <p className="muted">Mediators</p>
                  <div className="node-list">
                    {patient.mediators.map((m) => (
                      <div key={m.name} className="node node-m">
                        <span>{m.name}</span>
                        <strong className={riskClass(m.value)}>{m.value}%</strong>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="muted">Outcome</p>
                  <div className="node node-y">Mortality risk {patient.risk90}%</div>
                </div>
              </div>
              <p className="narrative">
                Dominant pathway: fluid overload and access instability are jointly amplifying short-term mortality risk. Priority interventions should reduce UF stress and improve access performance this week.
              </p>
            </Card>

            <Card title="Risk Profile">
              <div className="chips-wrap">
                {patient.phenotype.map((chip) => <span key={chip} className="chip inline-chip">{chip}</span>)}
              </div>
              <h4 className="mini-title">12 Week Risk Trajectory</h4>
              <Sparkline values={patient.trend12w} />
              <h4 className="mini-title">Current Alerts</h4>
              <ul className="alert-list">
                <li>Weekly risk rise exceeded 5%</li>
                <li>Two sessions below spKt/V 1.2</li>
                <li>Rising venous pressure pattern</li>
              </ul>
            </Card>
          </div>

          <div className="overview-2col">
            <Card title="Ranked Recommendations">
              {(patient.recommendations.length > 0 ? patient.recommendations : demoRecommendations).map((rec, idx) => (
                <div key={rec.action} className="rec-row">
                  <div>
                    <p className="rec-title">{idx + 1}. {rec.action}</p>
                    <p className="muted">Targets {rec.mediator} | Feasibility {rec.feasibility} | Urgency {rec.urgency}</p>
                  </div>
                  <div className="rec-right">
                    <strong className="improve">{rec.delta}%</strong>
                    <button className="btn">Assign</button>
                  </div>
                </div>
              ))}
            </Card>

            <Card title="What-if Scenario Builder">
              <div className="form-grid">
                {(patient.recommendations.length > 0 ? patient.recommendations : demoRecommendations).slice(0, 4).map((rec, idx) => (
                  <label key={rec.action} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={scenario.selected.includes(idx)}
                      onChange={(e) => {
                        setScenario((prev) => {
                          if (e.target.checked) return { ...prev, selected: [...prev.selected, idx] };
                          return { ...prev, selected: prev.selected.filter((i) => i !== idx) };
                        });
                      }}
                    />
                    <span>{rec.action}</span>
                  </label>
                ))}
              </div>

              <Slider label="Dry weight adjustment (kg)" min={-2} max={1} step={0.1} value={scenario.dryWeight} onChange={(v) => setScenario((p) => ({ ...p, dryWeight: Number(v) }))} />
              <Slider label="Session time (minutes)" min={180} max={300} step={15} value={scenario.sessionTime} onChange={(v) => setScenario((p) => ({ ...p, sessionTime: Number(v) }))} />
              <Slider label="Blood flow rate (mL/min)" min={250} max={400} step={25} value={scenario.bfr} onChange={(v) => setScenario((p) => ({ ...p, bfr: Number(v) }))} />
              <Slider label="Dialysate K (mEq/L)" min={1} max={4} step={0.5} value={scenario.dialysateK} onChange={(v) => setScenario((p) => ({ ...p, dialysateK: Number(v) }))} />

              <div className="sim-grid">
                <SimMetric label="30d" base={patient.risk30} sim={simulated.risk30} />
                <SimMetric label="90d" base={patient.risk90} sim={simulated.risk90} />
                <SimMetric label="1y" base={patient.risk1y} sim={simulated.risk1y} />
              </div>

              <div className="btn-row">
                <button className="btn btn-secondary" onClick={() => setScenario({ ...defaultScenario })}>Reset</button>
                <button className="btn">Apply Changes</button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab !== 'Overview' && <DomainTab tab={tab} />}
    </div>
  );
}

function DomainTab({ tab }) {
  const config = domainTabContent[tab] || domainTabContent['Session Data'];

  return (
    <section className="domain-layout">
      <div className="kpi-grid">
        {config.kpis.map((kpi) => (
          <KpiCard key={kpi.label} label={kpi.label} value={kpi.value} detail={kpi.detail} tone={kpi.tone} />
        ))}
      </div>

      <div className="overview-2col">
        <Card title={config.trendTitle}>
          {!config.hideTrendGraph && <Sparkline values={config.trendValues} height={180} />}
          <div className="bar-list">
            {config.bars.map((bar) => (
              <BarRow key={bar.label} label={bar.label} value={bar.value} tone={bar.tone} />
            ))}
          </div>
        </Card>

        <Card title={config.detailTitle}>
          <div className="table-mini-head">
            <span>Date</span>
            <span>Metric</span>
            <span>Status</span>
            <span>Notes</span>
          </div>
          {config.rows.map((row) => (
            <div key={row[0] + row[1]} className="table-mini-row">
              <span>{row[0]}</span>
              <span>{row[1]}</span>
              <span>{row[2]}</span>
              <span>{row[3]}</span>
            </div>
          ))}
        </Card>
      </div>
    </section>
  );
}

function KpiCard({ label, value, detail, tone = '' }) {
  return (
    <article className={`kpi-card ${tone}`}>
      <p>{label}</p>
      <h3>{value}</h3>
      <small>{detail}</small>
    </article>
  );
}

function Card({ title, children }) {
  return (
    <article className="panel-card">
      <h3>{title}</h3>
      {children}
    </article>
  );
}

function Sparkline({ values, height = 120 }) {
  const w = 600;
  const h = height;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 10) - 5;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg className="sparkline" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Trend chart">
      <polyline fill="none" stroke="#2f7df6" strokeWidth="3" points={points} />
    </svg>
  );
}

function Slider({ label, min, max, step, value, onChange }) {
  return (
    <label className="slider-row">
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function SimMetric({ label, base, sim }) {
  const delta = (sim - base).toFixed(1);
  return (
    <div className="sim-metric">
      <p>{label}</p>
      <strong>{sim}%</strong>
      <small>Baseline {base}% | Delta {delta}%</small>
    </div>
  );
}

function BarRow({ label, value, tone = 'good' }) {
  return (
    <div className="bar-row">
      <p>{label}</p>
      <div className="bar-track">
        <span className={`bar-fill ${tone}`} style={{ width: `${value}%` }} />
      </div>
      <strong>{value}%</strong>
    </div>
  );
}

function RiskBadge({ value }) {
  return <span className={`risk-pill ${riskClass(value)}`}>{value > 20 ? 'High' : value >= 10 ? 'Medium' : 'Low'}</span>;
}

const demoRecommendations = [
  { action: 'Increase session time to 4h 15m', mediator: 'Inadequacy', delta: -2.5, feasibility: 'Easy', urgency: 'High' },
  { action: 'Lower UF profile peak by 8%', mediator: 'Fluid overload', delta: -1.8, feasibility: 'Moderate', urgency: 'Routine' },
  { action: 'Schedule access surveillance', mediator: 'Access failure', delta: -1.6, feasibility: 'Moderate', urgency: 'High' },
  { action: 'Nutrition review and supplement plan', mediator: 'Malnutrition', delta: -1.2, feasibility: 'Easy', urgency: 'Routine' }
];

const domainTabContent = {
  'Session Data': {
    kpis: [
      { label: 'Sessions Completed', value: '11/12', detail: 'Last 4 weeks', tone: 'risk-low' },
      { label: 'Mean UF Volume', value: '2.7 L', detail: 'Per session', tone: 'risk-medium' },
      { label: 'IDWG Mean', value: '3.1 kg', detail: 'Above target', tone: 'risk-high' },
      { label: 'Premature Stops', value: '18%', detail: 'Requires intervention', tone: 'risk-medium' }
    ],
    trendTitle: 'Fluid + Hemodynamic Pattern',
    trendValues: [38, 42, 40, 49, 51, 55, 50, 61, 59, 63, 58, 67],
    bars: [
      { label: 'Stable sessions', value: 62, tone: 'good' },
      { label: 'IDH-associated sessions', value: 26, tone: 'warn' },
      { label: 'Early termination sessions', value: 12, tone: 'danger' }
    ],
    detailTitle: 'Recent Session Events',
    rows: [
      ['2026-02-01', 'UF rate spike', 'Warning', 'UF exceeded 12 mL/kg/hr'],
      ['2026-02-02', 'IDH episode', 'Critical', 'Nadir SBP 86 mmHg'],
      ['2026-02-04', 'Cramping', 'Info', 'Resolved with UF reduction'],
      ['2026-02-05', 'Early stop', 'Warning', 'Stopped 22 min early']
    ]
  },
  Adequacy: {
    kpis: [
      { label: 'Mean spKt/V', value: '1.22', detail: 'Target >= 1.40', tone: 'risk-high' },
      { label: 'Delivered Ratio', value: '84%', detail: 'Dose delivery below goal', tone: 'risk-medium' },
      { label: 'Missed Sessions', value: '8%', detail: 'Past 12 sessions', tone: 'risk-medium' },
      { label: 'Adequacy Debt', value: '1.6', detail: 'Weekly cumulative shortfall', tone: 'risk-high' }
    ],
    trendTitle: 'spKt/V and Delivery Trend',
    trendValues: [1.35, 1.32, 1.29, 1.27, 1.31, 1.24, 1.2, 1.22, 1.18, 1.21, 1.23, 1.22],
    bars: [
      { label: 'On-target sessions', value: 31, tone: 'good' },
      { label: 'Borderline sessions', value: 42, tone: 'warn' },
      { label: 'Below adequacy threshold', value: 27, tone: 'danger' }
    ],
    detailTitle: 'Adequacy Driver Breakdown',
    rows: [
      ['2026-01-28', 'Time shortfall', 'Warning', 'Delivered 212 vs prescribed 240 min'],
      ['2026-01-30', 'Low BFR', 'Warning', 'Delivered 275 mL/min'],
      ['2026-02-03', 'Low spKt/V', 'Critical', '1.14 for second consecutive run'],
      ['2026-02-05', 'Missed session', 'Critical', 'No-show, reschedule pending']
    ]
  },
  Access: {
    kpis: [
      { label: 'Access Type', value: 'CVC', detail: 'High-risk profile', tone: 'risk-high' },
      { label: 'Mean Venous Pressure', value: '192 mmHg', detail: 'Threshold 180', tone: 'risk-high' },
      { label: 'VP Slope', value: '+4.2', detail: 'mmHg/session', tone: 'risk-high' },
      { label: 'Cannulation Issues', value: '22%', detail: 'Last 3 months', tone: 'risk-medium' }
    ],
    trendTitle: 'Venous Pressure Trajectory',
    trendValues: [168, 170, 174, 178, 181, 184, 188, 190, 193, 195, 198, 201],
    bars: [
      { label: 'Normal VP range', value: 28, tone: 'good' },
      { label: 'Warning VP range', value: 37, tone: 'warn' },
      { label: 'Critical VP range', value: 35, tone: 'danger' }
    ],
    detailTitle: 'Access Complications Log',
    rows: [
      ['2026-01-26', 'High VP alarm', 'Warning', 'Persisted across 3 sessions'],
      ['2026-01-31', 'Poor flow', 'Warning', 'BFR capped at 280 mL/min'],
      ['2026-02-03', 'Infection concern', 'Critical', 'Exit-site erythema observed'],
      ['2026-02-05', 'Action', 'Info', 'Fistulogram requested']
    ]
  },
  'Labs & Meds': {
    kpis: [
      { label: 'Latest Hb', value: '9.4 g/dL', detail: 'Target 10-11.5', tone: 'risk-high' },
      { label: 'Albumin', value: '3.3 g/dL', detail: 'Nutritional concern', tone: 'risk-medium' },
      { label: 'Potassium', value: '5.8 mEq/L', detail: 'Critical high', tone: 'risk-high' },
      { label: 'Meds Alerts', value: '3', detail: 'Interaction / under-response', tone: 'risk-medium' }
    ],
    trendTitle: 'Key Lab Marker Trend',
    trendValues: [55, 58, 57, 60, 61, 64, 63, 66, 68, 65, 69, 71],
    bars: [
      { label: 'Labs within target', value: 39, tone: 'good' },
      { label: 'Borderline markers', value: 34, tone: 'warn' },
      { label: 'Out-of-range markers', value: 27, tone: 'danger' }
    ],
    detailTitle: 'Medication + Lab Alerts',
    rows: [
      ['2026-01-29', 'Hb low despite ESA', 'Warning', 'Consider ESA dose adjustment'],
      ['2026-02-01', 'Potassium high', 'Critical', 'Review ACEI/ARB and diet'],
      ['2026-02-04', 'Phosphorus high', 'Warning', 'Binder adherence uncertain'],
      ['2026-02-05', 'MBD panel due', 'Info', 'PTH and vitamin D pending']
    ]
  },
  'Events & Tasks': {
    kpis: [
      { label: 'Open Tasks', value: '7', detail: 'Care-team queue', tone: 'risk-medium' },
      { label: 'Urgent Tasks', value: '2', detail: 'Due in <24h', tone: 'risk-high' },
      { label: 'Overdue Tasks', value: '1', detail: 'Escalation required', tone: 'risk-high' },
      { label: 'Recent Events', value: '5', detail: '30-day clinical timeline', tone: 'risk-medium' }
    ],
    trendTitle: 'Task Throughput Trend',
    trendValues: [44, 46, 42, 50, 47, 53, 58, 56, 61, 59, 63, 65],
    bars: [
      { label: 'Completed on time', value: 68, tone: 'good' },
      { label: 'Completed late', value: 22, tone: 'warn' },
      { label: 'Pending beyond due date', value: 10, tone: 'danger' }
    ],
    detailTitle: 'Clinical Timeline + Tasks',
    rows: [
      ['2026-01-27', 'Hospitalization', 'Critical', 'Admitted for fluid overload'],
      ['2026-01-30', 'Discharge follow-up', 'Warning', 'Review UF plan this week'],
      ['2026-02-03', 'Access scan task', 'Info', 'Assigned to vascular team'],
      ['2026-02-05', 'Dietitian consult', 'Info', 'Scheduled for tomorrow']
    ]
  },
  'Data Quality': {
    hideTrendGraph: true,
    kpis: [
      { label: 'Overall Quality Score', value: '81/100', detail: 'Prediction confidence impacted', tone: 'risk-medium' },
      { label: 'Vitals Missingness', value: '17%', detail: 'Nadir SBP capture gaps', tone: 'risk-medium' },
      { label: 'Lab Freshness', value: '19 days', detail: 'Since last full panel', tone: 'risk-high' },
      { label: 'Documentation Gaps', value: '6', detail: 'Session notes incomplete', tone: 'risk-high' }
    ],
    trendTitle: 'Data Completeness Trend',
    trendValues: [84, 83, 82, 82, 81, 80, 79, 80, 81, 82, 81, 81],
    bars: [
      { label: 'Complete data points', value: 73, tone: 'good' },
      { label: 'Partial data points', value: 18, tone: 'warn' },
      { label: 'Missing critical fields', value: 9, tone: 'danger' }
    ],
    detailTitle: 'Quality Alerts and Recovery Tasks',
    rows: [
      ['2026-01-30', 'Missing BP nadir', 'Warning', '4 sessions without nadir capture'],
      ['2026-02-01', 'Lab overdue', 'Critical', 'No phosphorus in 5 weeks'],
      ['2026-02-04', 'Inconsistent weights', 'Warning', 'Large pre/post outlier detected'],
      ['2026-02-05', 'Task generated', 'Info', 'Nurse documentation reminder sent']
    ]
  }
};

export default App;
