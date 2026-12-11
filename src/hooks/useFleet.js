import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { fetchVehicles } from '../lib/api.js';
import { mergeVehicleUpdates } from '../lib/fleet.js';
import { advanceVehicle, createFleet } from '../../shared/fleet.js';

const MAX_HISTORY = 24;
const MAX_BACKOFF_MS = 15_000;
const LOCAL_TICK_MS = 2000;
const LOCAL_BATCH = 14;

const initialState = {
  vehicles: [],
  status: 'loading',
  error: null,
  connection: 'connecting',
  lastUpdate: null,
  source: 'api',
  history: new Map(),
};

function withHistory(history, updates) {
  const next = new Map(history);
  for (const update of updates) {
    const values = next.get(update.id) ?? [];
    next.set(update.id, [...values, update.speed].slice(-MAX_HISTORY));
  }
  return next;
}

function reducer(state, action) {
  switch (action.type) {
    case 'loading':
      return { ...state, status: 'loading', error: null };
    case 'snapshot':
      return { ...state, vehicles: action.vehicles, status: 'ready', source: 'api' };
    case 'snapshot-fallback':
      return {
        ...state,
        vehicles: action.vehicles,
        status: 'ready',
        source: 'local',
        connection: 'simulated',
        lastUpdate: action.at,
        error: null,
      };
    case 'snapshot-error':
      return { ...state, status: 'error', error: action.error };
    case 'connection':
      return { ...state, connection: action.connection };
    case 'positions':
      return {
        ...state,
        vehicles: mergeVehicleUpdates(state.vehicles, action.vehicles),
        history: withHistory(state.history, action.vehicles),
        lastUpdate: action.at,
      };
    default:
      return state;
  }
}

/**
 * Loads the fleet from REST, keeps it live over the WebSocket feed, and falls
 * back to a fully client-side simulation when the site is hosted statically
 * (for example GitHub Pages) and the API is not reachable.
 */
export function useFleet() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [retryToken, setRetryToken] = useState(0);
  const vehiclesRef = useRef([]);

  useEffect(() => {
    vehiclesRef.current = state.vehicles;
  }, [state.vehicles]);

  useEffect(() => {
    const controller = new AbortController();

    fetchVehicles(controller.signal)
      .then((data) => dispatch({ type: 'snapshot', vehicles: data }))
      .catch((cause) => {
        if (cause.name === 'AbortError') return;
        if (!cause.status || cause.status === 404) {
          dispatch({
            type: 'snapshot-fallback',
            vehicles: createFleet(400, 20261211),
            at: new Date().toISOString(),
          });
        } else {
          dispatch({ type: 'snapshot-error', error: cause });
        }
      });

    return () => controller.abort();
  }, [retryToken]);

  useEffect(() => {
    // Only open the live socket once the REST snapshot proves an API exists.
    // Static deployments fall back to the local simulation instead.
    if (state.source === 'local' || state.status !== 'ready') return undefined;

    let socket;
    let reconnectTimer;
    let attempt = 0;
    let disposed = false;

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      socket = new WebSocket(`${protocol}://${window.location.host}/positions`);
      dispatch({ type: 'connection', connection: attempt === 0 ? 'connecting' : 'reconnecting' });

      socket.onopen = () => {
        attempt = 0;
        dispatch({ type: 'connection', connection: 'live' });
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type !== 'positions' || !Array.isArray(payload.vehicles)) return;
          dispatch({ type: 'positions', vehicles: payload.vehicles, at: payload.at });
        } catch {
          // Ignore malformed frames and keep the stream alive.
        }
      };

      socket.onclose = () => {
        if (disposed) return;
        dispatch({ type: 'connection', connection: 'reconnecting' });
        attempt += 1;
        reconnectTimer = setTimeout(connect, Math.min(1000 * 2 ** attempt, MAX_BACKOFF_MS));
      };

      socket.onerror = () => socket.close();
    };

    connect();

    return () => {
      disposed = true;
      clearTimeout(reconnectTimer);
      if (!socket) return;
      socket.onopen = null;
      socket.onmessage = null;
      socket.onclose = null;
      socket.onerror = null;
      if (socket.readyState === WebSocket.CONNECTING) {
        socket.addEventListener('open', () => socket.close(), { once: true });
      } else {
        socket.close();
      }
    };
  }, [state.source, state.status]);

  useEffect(() => {
    if (state.source !== 'local') return undefined;

    const timer = setInterval(() => {
      const current = vehiclesRef.current;
      if (current.length === 0) return;

      const picked = new Set();
      const updates = [];
      while (updates.length < LOCAL_BATCH && picked.size < current.length) {
        const index = Math.floor(Math.random() * current.length);
        if (picked.has(index)) continue;
        picked.add(index);
        const vehicle = { ...current[index] };
        advanceVehicle(vehicle, LOCAL_TICK_MS);
        updates.push(vehicle);
      }

      dispatch({ type: 'positions', vehicles: updates, at: new Date().toISOString() });
    }, LOCAL_TICK_MS);

    return () => clearInterval(timer);
  }, [state.source]);

  const getHistory = useCallback((id) => state.history.get(id) ?? [], [state.history]);
  const retry = useCallback(() => {
    dispatch({ type: 'loading' });
    setRetryToken((token) => token + 1);
  }, []);

  return { ...state, getHistory, retry };
}
