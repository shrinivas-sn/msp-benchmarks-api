import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import mspData from '../generated/msp-price-list.json';

function MspTable({ heading, seasonLabel, crops, onSelectCrop }) {
  return (
    <section className="card" style={{ marginBottom: 24 }}>
      <h2>
        {heading} {seasonLabel ? `(${seasonLabel})` : ''}
      </h2>
      <div className="table-wrap" style={{ overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>Crop</th>
              <th>Season</th>
              <th>Current MSP</th>
              <th>Previous Year</th>
              <th>Increase</th>
              <th>Cost (A2+FL)</th>
              <th>History Endpoint</th>
            </tr>
          </thead>
          <tbody>
            {crops.map((crop) => (
              <tr key={crop.crop_slug}>
                <td>{crop.crop_name}</td>
                <td>{crop.marketing_season}</td>
                <td>₹{crop.fixed_price.toLocaleString('en-IN')} / qtl</td>
                <td>
                  {crop.previous_year_price != null
                    ? `₹${crop.previous_year_price.toLocaleString('en-IN')}`
                    : '—'}
                </td>
                <td>
                  {crop.absolute_increase != null
                    ? `+₹${crop.absolute_increase.toLocaleString('en-IN')} (${crop.percentage_increase}%)`
                    : '—'}
                </td>
                <td>{crop.cost_a2_fl != null ? `₹${crop.cost_a2_fl.toLocaleString('en-IN')}` : '—'}</td>
                <td>
                  <button
                    type="button"
                    className="code-tab-btn"
                    onClick={() => onSelectCrop(crop.crop_slug)}
                  >
                    /v1/msp/crops/{crop.crop_slug}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function MspPriceListPage() {
  const [filter, setFilter] = useState('');
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const abortRef = useRef(null);
  const snapshotDate = String(mspData.meta?.last_snapshot_at || '').slice(0, 10);

  async function loadCropHistory(slug) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setHistoryLoading(true);
    setHistoryError('');
    try {
      const res = await fetch(`/v1/msp/crops/${encodeURIComponent(slug)}`, { signal: ctrl.signal });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setSelectedHistory(null);
        setHistoryError(json?.error?.message || `HTTP ${res.status}`);
        return;
      }
      setSelectedHistory(json.data);
    } catch (err) {
      if (err.name !== 'AbortError') setHistoryError(err.message || 'Failed to load crop history.');
    } finally {
      if (abortRef.current === ctrl) setHistoryLoading(false);
    }
  }

  const matchCrop = (crop) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return `${crop.crop_name} ${crop.category} ${crop.crop_slug}`.toLowerCase().includes(q);
  };

  const kharif = useMemo(() => mspData.kharif.filter(matchCrop), [filter]);
  const rabi = useMemo(() => mspData.rabi.filter(matchCrop), [filter]);
  const commercial = useMemo(() => mspData.commercial.filter(matchCrop), [filter]);

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 40 }}>
      <section className="hero" style={{ textAlign: 'left', marginBottom: 24 }}>
        <h1>MSP price list: kharif and rabi crops</h1>
        <p>
          Current minimum support prices across {mspData.meta.commodities_count} mandated crops from{' '}
          {mspData.meta.source_primary} and {mspData.meta.source_secondary} (snapshot {snapshotDate}). Latest seasons:{' '}
          {mspData.meta.kharif_marketing_season} (Kharif) and {mspData.meta.rabi_marketing_season} (Rabi).
        </p>

        <div style={{ marginTop: 12, maxWidth: 360 }}>
          <label htmlFor="msp-crop-filter" style={{ display: 'block', marginBottom: 4 }}>
            Filter crop or category
          </label>
          <input
            id="msp-crop-filter"
            type="search"
            className="search-input"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="e.g. wheat, paddy, gram, mustard"
          />
        </div>
      </section>

      {historyLoading && <p>Loading crop history…</p>}
      {historyError && <p role="alert">{historyError}</p>}
      {selectedHistory && (
        <section className="card" style={{ marginBottom: 24 }}>
          <h2>
            {selectedHistory.commodity?.name} historical MSP ({selectedHistory.history?.length || 0} years)
          </h2>
          <p>
            Endpoint: <code>/v1/msp/crops/{selectedHistory.commodity?.slug}</code>
          </p>
          <div className="table-wrap" style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Season</th>
                  <th>Year</th>
                  <th>MSP (₹/qtl)</th>
                  <th>Cost A2+FL</th>
                </tr>
              </thead>
              <tbody>
                {(selectedHistory.history || []).slice(0, 10).map((row) => (
                  <tr key={`${row.crop_year}-${row.marketing_season}`}>
                    <td>{row.marketing_season}</td>
                    <td>{row.crop_year}</td>
                    <td>₹{row.fixed_price}</td>
                    <td>{row.cost_a2_fl != null ? `₹${row.cost_a2_fl}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <MspTable
        heading="Kharif crops MSP"
        seasonLabel={mspData.meta.kharif_marketing_season}
        crops={kharif}
        onSelectCrop={loadCropHistory}
      />

      <MspTable
        heading="Rabi crops MSP"
        seasonLabel={mspData.meta.rabi_marketing_season}
        crops={rabi}
        onSelectCrop={loadCropHistory}
      />

      <MspTable
        heading="Commercial &amp; calendar-year crops MSP"
        seasonLabel=""
        crops={commercial}
        onSelectCrop={loadCropHistory}
      />

      <section className="card">
        <h2>Use this as an API</h2>
        <p>Fetch current MSP benchmarks or historical crop series in JSON without an API key:</p>
        <pre>
          <code>curl &quot;https://msp-benchmarks-api.vercel.app/v1/msp/current&quot;</code>
        </pre>
        <p>
          <Link to="/docs">Read full MSP API documentation</Link>
        </p>
      </section>
    </div>
  );
}
