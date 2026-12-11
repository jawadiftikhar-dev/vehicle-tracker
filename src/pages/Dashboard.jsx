import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFleet } from '../hooks/useFleet.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import {
  filterVehicles,
  formatClock,
  paginate,
  REGION_OPTIONS,
  SORT_OPTIONS,
  sortVehicles,
  STATUS_OPTIONS,
  summarizeFleet,
} from '../lib/fleet.js';
import ConnectionChip from '../components/ui/ConnectionChip.jsx';
import Icon from '../components/ui/Icon.jsx';
import FleetMap from '../components/dashboard/FleetMap.jsx';
import VehicleDrawer from '../components/dashboard/VehicleDrawer.jsx';
import VehicleTable from '../components/dashboard/VehicleTable.jsx';

const PAGE_SIZE = 10;

function Kpi({ label, value, meta, action, pressed, onClick }) {
  const content = (
    <>
      <span className="kpi__label">{label}</span>
      <span className="kpi__value">{value}</span>
      <span className="kpi__meta">{meta}</span>
    </>
  );

  if (!action) {
    return <div className="kpi">{content}</div>;
  }

  return (
    <button type="button" className="kpi kpi--action" aria-pressed={pressed} onClick={onClick}>
      {content}
    </button>
  );
}

export default function Dashboard() {
  usePageMeta({
    title: 'Live console',
    description:
      'The Fleet Tracker live console: a real-time map, searchable fleet table and telemetry drawer for 400 simulated vehicles.',
    path: '/dashboard',
  });

  const [params, setParams] = useSearchParams();
  const { vehicles, status, error, connection, lastUpdate, source, getHistory, retry } = useFleet();

  const query = params.get('q') ?? '';
  const statusFilter = params.get('status') ?? 'all';
  const region = params.get('region') ?? 'all';
  const sort = params.get('sort') ?? 'id';
  const pageParam = Number.parseInt(params.get('page') ?? '1', 10) || 1;
  const selectedId = params.get('vehicle');

  const setParam = useCallback(
    (key, value) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          const remove = !value || value === 'all' || (key === 'page' && String(value) === '1');
          if (remove) next.delete(key);
          else next.set(key, String(value));
          if (key !== 'page' && key !== 'vehicle') next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const filtered = useMemo(
    () => filterVehicles(vehicles, { query, status: statusFilter, region }),
    [vehicles, query, statusFilter, region],
  );
  const sorted = useMemo(() => sortVehicles(filtered, sort), [filtered, sort]);
  const paged = useMemo(() => paginate(sorted, pageParam, PAGE_SIZE), [sorted, pageParam]);
  const summary = useMemo(() => summarizeFleet(vehicles), [vehicles]);
  const overspeed = useMemo(
    () => vehicles.filter((vehicle) => vehicle.status === 'active' && vehicle.speed > 100).length,
    [vehicles],
  );

  const selectedVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.id === selectedId) ?? null,
    [vehicles, selectedId],
  );
  const selectedHistory = selectedId ? getHistory(selectedId) : [];

  const hasFilters = Boolean(query) || statusFilter !== 'all' || region !== 'all' || sort !== 'id';
  const openVehicle = useCallback((id) => setParam('vehicle', id), [setParam]);
  const closeVehicle = useCallback(() => setParam('vehicle', ''), [setParam]);
  const clearFilters = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);
  const toggleStatus = (next) => setParam('status', statusFilter === next ? 'all' : next);

  return (
    <div className="console">
      <div className="console__inner">
        <header className="console-head">
          <div>
            <p className="mono-label">Live fleet console</p>
            <h1>Fleet overview</h1>
          </div>
          <div className="console-head__status">
            <ConnectionChip state={connection} />
            <span className="console-head__stamp mono">
              {lastUpdate ? `LAST UPDATE ${formatClock(lastUpdate)} UTC` : 'AWAITING FIRST FRAME'} ·{' '}
              {source === 'local' ? 'LOCAL SIM' : '2S CADENCE'}
            </span>
          </div>
        </header>

        {status === 'loading' ? (
          <div className="console-loading">
            <p className="mono-label" role="status">
              Loading fleet snapshot…
            </p>
            <div className="skeleton-grid" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <div className="skeleton" key={index} />
              ))}
            </div>
            <div className="console-grid" aria-hidden="true">
              <div className="skeleton-panel" />
              <div className="skeleton-panel" />
            </div>
          </div>
        ) : null}

        {status === 'error' ? (
          <div className="console-state" role="alert">
            <Icon name="alert" className="icon--lg" />
            <h2>The fleet snapshot did not load.</h2>
            <p>
              {error?.message ?? 'The API did not respond.'} Check that the API server is
              running on port 4000, then retry.
            </p>
            <button type="button" className="btn btn--signal" onClick={retry}>
              Retry connection
            </button>
          </div>
        ) : null}

        {status === 'ready' ? (
          <>
            <section aria-label="Fleet summary">
              <div className="kpi-grid">
                <Kpi label="Vehicles" value={summary.total} meta="In the demo fleet" />
                <Kpi
                  label="Active"
                  value={summary.byStatus.active}
                  meta="Filter active"
                  action
                  pressed={statusFilter === 'active'}
                  onClick={() => toggleStatus('active')}
                />
                <Kpi
                  label="Idle"
                  value={summary.byStatus.idle}
                  meta="Filter idle"
                  action
                  pressed={statusFilter === 'idle'}
                  onClick={() => toggleStatus('idle')}
                />
                <Kpi
                  label="Maintenance"
                  value={summary.byStatus.maintenance}
                  meta="Filter maintenance"
                  action
                  pressed={statusFilter === 'maintenance'}
                  onClick={() => toggleStatus('maintenance')}
                />
                <Kpi label="Avg speed" value={`${summary.averageSpeed.toFixed(0)}`} meta="km/h while active" />
                <Kpi
                  label="Over 100"
                  value={overspeed}
                  meta="Sort fastest first"
                  action
                  pressed={sort === 'speed-desc'}
                  onClick={() => setParam('sort', sort === 'speed-desc' ? 'id' : 'speed-desc')}
                />
              </div>
            </section>

            <div className="console-toolbar">
              <div className="console-toolbar__filters">
                <div className="field">
                  <label htmlFor="fleet-search">Search fleet</label>
                  <div className="search-input">
                    <Icon name="search" />
                    <input
                      id="fleet-search"
                      type="search"
                      placeholder="ID, plate, driver, model"
                      value={query}
                      onChange={(event) => setParam('q', event.target.value)}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="status-filter">Status</label>
                  <select
                    id="status-filter"
                    value={statusFilter}
                    onChange={(event) => setParam('status', event.target.value)}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option === 'all' ? 'All statuses' : option[0].toUpperCase() + option.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="region-filter">Region</label>
                  <select
                    id="region-filter"
                    value={region}
                    onChange={(event) => setParam('region', event.target.value)}
                  >
                    {REGION_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option === 'all' ? 'All regions' : option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="sort-filter">Sort</label>
                  <select
                    id="sort-filter"
                    value={sort}
                    onChange={(event) => setParam('sort', event.target.value)}
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="console-toolbar__meta">
                <span>
                  {filtered.length} MATCHING / {vehicles.length} TOTAL
                </span>
                {hasFilters ? (
                  <button type="button" className="link-button" onClick={clearFilters}>
                    Clear filters
                  </button>
                ) : null}
              </div>
            </div>

            <div className="console-grid">
              <section className="console-map panel" aria-labelledby="map-heading">
                <div className="panel__head">
                  <h2 id="map-heading" className="panel__title">
                    Live map
                  </h2>
                  <span className="chip chip--muted">{filtered.length} shown</span>
                </div>
                <FleetMap vehicles={filtered} selectedId={selectedId} onSelect={openVehicle} />
                <div className="map-legend" aria-label="Map legend">
                  <span className="map-legend__item map-legend__item--active">
                    <span className="map-legend__dot" aria-hidden="true" /> Active
                  </span>
                  <span className="map-legend__item map-legend__item--idle">
                    <span className="map-legend__dot" aria-hidden="true" /> Idle
                  </span>
                  <span className="map-legend__item map-legend__item--maintenance">
                    <span className="map-legend__dot" aria-hidden="true" /> Maintenance
                  </span>
                  <span className="map-legend__item map-legend__item--offline">
                    <span className="map-legend__dot" aria-hidden="true" /> Offline
                  </span>
                </div>
              </section>

              <section className="console-table panel" aria-labelledby="table-heading">
                <div className="panel__head">
                  <h2 id="table-heading" className="panel__title">
                    Fleet table
                  </h2>
                  <span className="mono console-head__stamp">
                    PAGE {paged.page} / {paged.pageCount}
                  </span>
                </div>
                <div className="console-table__body">
                  <VehicleTable vehicles={paged.items} selectedId={selectedId} onSelect={openVehicle} />
                  <nav className="pagination" aria-label="Fleet table pages">
                    <span className="pagination__status">
                      {sorted.length} vehicles · page {paged.page} of {paged.pageCount}
                    </span>
                    <div className="pagination__buttons">
                      <button
                        type="button"
                        onClick={() => setParam('page', paged.page - 1)}
                        disabled={paged.page <= 1}
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={() => setParam('page', paged.page + 1)}
                        disabled={paged.page >= paged.pageCount}
                      >
                        Next
                      </button>
                    </div>
                  </nav>
                </div>
              </section>
            </div>
          </>
        ) : null}
      </div>

      <VehicleDrawer vehicle={selectedVehicle} history={selectedHistory} onClose={closeVehicle} />
    </div>
  );
}
