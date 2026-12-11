import StatusBadge from '../ui/StatusBadge.jsx';

export default function VehicleTable({ vehicles, selectedId, onSelect }) {
  if (vehicles.length === 0) {
    return (
      <div className="empty-state">
        <h3>No vehicles match.</h3>
        <p>Try a different status, region or search term. The fleet is still moving behind the filter.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption className="visually-hidden">
          Vehicles on this page of the fleet table
        </caption>
        <thead>
          <tr>
            <th scope="col">Vehicle</th>
            <th scope="col">Status</th>
            <th scope="col">Region</th>
            <th scope="col" className="num">Speed</th>
            <th scope="col">
              <span className="visually-hidden">Details</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id} data-selected={vehicle.id === selectedId}>
              <td>
                <span className="vehicle-cell">
                  <strong>{vehicle.id}</strong>
                  <span>
                    {vehicle.plate} · {vehicle.driver}
                  </span>
                </span>
              </td>
              <td>
                <StatusBadge status={vehicle.status} />
              </td>
              <td>{vehicle.region}</td>
              <td className="num">{vehicle.speed.toFixed(0)}</td>
              <td>
                <button
                  type="button"
                  className="row-button"
                  onClick={() => onSelect(vehicle.id)}
                  aria-label={`View details for ${vehicle.id}`}
                >
                  Details
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
