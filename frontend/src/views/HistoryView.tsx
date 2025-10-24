import { useMemo } from 'react';
import { CheckCircle, Clock } from 'lucide-react';

import type { UserProfile } from '../types';

interface HistoryViewProps {
  checkInHistory: Date[];
  user: UserProfile;
  onBack: () => void;
}

export function HistoryView({ checkInHistory, user, onBack }: HistoryViewProps) {
  const hasHistory = checkInHistory.length > 0;

  const weeklyCount = useMemo(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return checkInHistory.filter((date) => new Date(date) > weekAgo).length;
  }, [checkInHistory]);

  return (
    <div className="min-h-screen bg-blue-50 p-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-blue-600 text-white p-4 flex items-center">
          <button onClick={onBack} className="mr-4 p-2 hover:bg-blue-700 rounded-lg">
            ←
          </button>
          <h1 className="text-xl font-bold">Check-in History</h1>
        </div>

        <div className="p-6">
          {!hasHistory ? (
            <div className="text-center py-8">
              <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No check-ins yet</p>
              <p className="text-gray-400">Your check-in history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {checkInHistory.slice(0, 10).map((checkIn, index) => (
                <div key={`${checkIn}-${index}`} className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center">
                  <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
                  <div>
                    <p className="font-medium text-green-800">Checked in successfully</p>
                    <p className="text-green-600 text-sm">
                      {new Date(checkIn).toLocaleDateString()} at {new Date(checkIn).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {hasHistory && (
            <div className="mt-6 p-4 bg-blue-50 rounded-xl">
              <h3 className="font-bold text-blue-800 mb-2">Statistics</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-blue-600">Total check-ins:</span>
                  <span className="font-bold text-blue-800">{user.totalCheckIns}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-blue-600">Current streak:</span>
                  <span className="font-bold text-blue-800">{user.streak} days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-blue-600">This week:</span>
                  <span className="font-bold text-blue-800">{weeklyCount}/7 days</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
