export function ResponderCard({
  responder,
  onStatusChange,
  onDelete,
}: any) {
  const loadRatio =
    responder.currentLoad / responder.capacityLimit;

  const loadColor =
    loadRatio >= 1 ? "text-red-600" : "text-green-600";

  return (
    <div className="border p-3 rounded-lg flex justify-between items-center">
      
      {/* INFO */}
      <div>
        <h3 className="font-bold">{responder.name}</h3>
        <p className="text-sm text-gray-500">
          {responder.type} • {responder.contactNumber}
        </p>

        <p className={`text-sm ${loadColor}`}>
          Load: {responder.currentLoad}/{responder.capacityLimit}
        </p>
      </div>

      {/* CONTROLS */}
      <div className="flex gap-2 items-center">

        <select
          value={responder.status}
          onChange={(e) =>
            onStatusChange(responder.id, e.target.value)
          }
          className="border p-1"
        >
          <option value="AVAILABLE">AVAILABLE</option>
          <option value="BUSY">BUSY</option>
          <option value="OFFLINE">OFFLINE</option>
        </select>

        <button
          onClick={() => onDelete(responder.id)}
          className="text-red-600 text-sm"
        >
          Remove
        </button>
      </div>
    </div>
  );
}