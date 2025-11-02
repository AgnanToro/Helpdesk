import React from 'react';
import { Ticket } from '../types';

interface ProgressChartProps {
  tickets: Ticket[];
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ tickets }) => {
  const total = tickets.length;
  const open = tickets.filter(t => ['new', 'pending', 'validated'].includes(t.status.toLowerCase())).length;
  const inProgress = tickets.filter(t => ['assigned', 'in_progress'].includes(t.status.toLowerCase())).length;
  const resolved = tickets.filter(t => ['completed', 'closed'].includes(t.status.toLowerCase())).length;
  const closed = tickets.filter(t => t.status.toLowerCase() === 'closed').length;

  const data = [
    { label: 'Open', value: open, color: '#3B82F6' },
    { label: 'In Progress', value: inProgress, color: '#F59E0B' },
    { label: 'Resolved', value: resolved, color: '#10B981' },
    { label: 'Closed', value: closed, color: '#6B7280' },
  ];

  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Progress</h3>
      <div className="space-y-4">
        {data.map((item, index) => (
          <div key={index} className="flex items-center space-x-4">
            <div className="w-24 text-sm font-medium text-gray-700">{item.label}</div>
            <div className="flex-1">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full transition-all duration-300"
                  style={{
                    width: `${(item.value / maxValue) * 100}%`,
                    backgroundColor: item.color,
                  }}
                ></div>
              </div>
            </div>
            <div className="w-12 text-sm font-semibold text-gray-900 text-right">
              {item.value}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 text-sm text-gray-500">
        Total Tickets: {total}
      </div>
    </div>
  );
};