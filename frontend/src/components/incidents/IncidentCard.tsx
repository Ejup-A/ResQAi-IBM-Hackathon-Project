
// ============================================================================
// RESQ AI - Incident Card Component
// Displays incident details and allows responder actions
// ============================================================================

import React from 'react';
import { Incident, IncidentStatus, IncidentPriority } from '../../types'; // Adjusted path
import { motion } from 'framer-motion';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const getStatusColor = (status: IncidentStatus) => {
  switch (status) {
    case IncidentStatus.REPORTED:
    case IncidentStatus.VERIFIED:
      return 'bg-yellow-500';
    case IncidentStatus.ASSIGNED:
    case IncidentStatus.EN_ROUTE:
    case IncidentStatus.ON_SCENE:
    case IncidentStatus.IN_PROGRESS:
      return 'bg-blue-500';
    case IncidentStatus.RESOLVED:
    case IncidentStatus.CLOSED:
      return 'bg-green-500';
    case IncidentStatus.FALSE_ALARM:
      return 'bg-gray-500';
    default:
      return 'bg-gray-400';
  }
};

const getPriorityColor = (priority: SeverityLevel) => {
  switch (priority) {
    case IncidentPriority.LOW:
      return 'text-green-400';
    case IncidentPriority.MEDIUM:
      return 'text-yellow-400';
    case IncidentPriority.HIGH:
      return 'text-orange-400';
    case IncidentPriority.CRITICAL:
      return 'text-red-500';
    default:
      return 'text-gray-400';
  }
};

// ============================================================================
// COMPONENT PROPS
// ============================================================================

interface IncidentCardProps {
  incident: Incident;
  onAction: (incidentId: string, action: 'accept' | 'enRoute' | 'onScene' | 'resolved') => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const IncidentCard: React.FC<IncidentCardProps> = ({ incident, onAction }) => {
  const isAssigned = incident.status === IncidentStatus.ASSIGNED ||
                     incident.status === IncidentStatus.EN_ROUTE ||
                     incident.status === IncidentStatus.ON_SCENE ||
                     incident.status === IncidentStatus.IN_PROGRESS;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-gray-900 rounded-lg shadow-xl p-5 border border-gray-700 hover:border-red-600 transition-all duration-200 ease-in-out flex flex-col justify-between"
    >
      <div>
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-bold text-red-400">{incident.title}</h3>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(incident.status)} text-white`}>
            {incident.status.replace(/_/g, ' ')}
          </span>
        </div>
        <p className="text-gray-300 text-sm mb-4">{incident.description}</p>
        <div className="text-sm text-gray-400 space-y-1">
          <p>
            Category: <span className="font-medium text-gray-200">{incident.category.replace(/_/g, ' ')}</span>
          </p>
          <p>
            Severity:{' '}
            <span className={`font-medium ${getPriorityColor(incident.severity)}`}>
              {incident.severity.replace(/_/g, ' ')}
            </span>
          </p>
          <p>
            Location: <span className="font-medium text-gray-200">{incident.locationDescription}</span>
          </p>
          {incident.assignedResponderName && (
            <p>
              Assigned To: <span className="font-medium text-red-300">{incident.assignedResponderName}</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {incident.status === IncidentStatus.VERIFIED && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onAction(incident.id, 'accept')}
            className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
          >
            Accept Incident
          </motion.button>
        )}

        {incident.status === IncidentStatus.ASSIGNED && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onAction(incident.id, 'enRoute')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Mark En Route
          </motion.button>
        )}

        {incident.status === IncidentStatus.EN_ROUTE && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onAction(incident.id, 'onScene')}
            className="px-4 py-2 bg-purple-600 text-white rounded-md text-sm font-medium hover:bg-purple-700 transition-colors"
          >
            Mark On Scene
          </motion.button>
        )}

        {(incident.status === IncidentStatus.ON_SCENE || incident.status === IncidentStatus.IN_PROGRESS) && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onAction(incident.id, 'resolved')}
            className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Mark Resolved
          </motion.button>
        )}
      </div>
    </motion.div>
  );
};
