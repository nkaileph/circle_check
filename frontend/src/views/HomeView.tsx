import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, BarChart3, CheckCircle, Clock, Heart, LogOut, MapPin, Phone } from 'lucide-react';

import { VIEWS, type ViewKey } from '../constants';
import type { UserProfile } from '../types';

interface EmergencyLocation {
  lat: number;
  lng: number;
  address?: string;
}

interface HomeViewProps {
  user: UserProfile;
  hasCheckedInToday: boolean;
  hoursSinceLastCheckIn: number | null;
  onCheckIn: () => void;
  onLogout: () => void;
  onNavigate: (view: ViewKey) => void;
  onEmergency: (payload: { message?: string; location?: EmergencyLocation }) => Promise<{ message: string }>;
  isAdmin: boolean;
}

export function HomeView({
  user,
  hasCheckedInToday,
  hoursSinceLastCheckIn,
  onCheckIn,
  onLogout,
  onNavigate,
  onEmergency,
  isAdmin,
}: HomeViewProps) {
  const [showEmergency, setShowEmergency] = useState(false);
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [coordinates, setCoordinates] = useState<EmergencyLocation | null>(null);
  const [emergencyNote, setEmergencyNote] = useState('');
  const [isSendingEmergency, setIsSendingEmergency] = useState(false);
  const [emergencyFeedback, setEmergencyFeedback] = useState<string | null>(null);
  const [emergencyError, setEmergencyError] = useState<string | null>(null);

  const lastCheckInTime = useMemo(() => {
    if (!user.lastCheckIn) {
      return null;
    }
    return new Date(user.lastCheckIn).toLocaleTimeString();
  }, [user.lastCheckIn]);

  const requestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setLocationError('Location services are not available on this device.');
      setCoordinates(null);
      return;
    }

    setIsRequestingLocation(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsRequestingLocation(false);
      },
      (error) => {
        setLocationError(error.message || 'Unable to retrieve location.');
        setIsRequestingLocation(false);
        setCoordinates(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  }, []);

  useEffect(() => {
    if (showEmergency && !isRequestingLocation) {
      setEmergencyError(null);
      setEmergencyFeedback(null);
      requestLocation();
    }
  }, [showEmergency, isRequestingLocation, requestLocation]);

  const handleEmergencyConfirm = useCallback(async () => {
    try {
      setIsSendingEmergency(true);
      setEmergencyError(null);

      const response = await onEmergency({
        message: emergencyNote.trim() ? emergencyNote.trim() : undefined,
        location: coordinates ?? undefined,
      });

      setEmergencyFeedback(response.message || 'Emergency alert sent to your circle members.');
      setShowEmergency(false);
      setEmergencyNote('');
    } catch (error) {
      setEmergencyError(error instanceof Error ? error.message : 'Unable to send alert.');
    } finally {
      setIsSendingEmergency(false);
    }
  }, [onEmergency, emergencyNote, coordinates]);

  const locationSummary = useMemo(() => {
    if (isRequestingLocation) {
      return 'Locating you...';
    }

    if (coordinates) {
      return `Located at ${coordinates.lat.toFixed(4)}, ${coordinates.lng.toFixed(4)}`;
    }

    if (locationError) {
      return locationError;
    }

    return 'Location not available yet.';
  }, [isRequestingLocation, coordinates, locationError]);

  return (
    <div className="min-h-screen bg-blue-50 p-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-blue-600 text-white p-6 text-center relative">
          <button
            onClick={onLogout}
            className="absolute top-4 right-4 p-2 hover:bg-blue-700 rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
          <Heart className="w-12 h-12 mx-auto mb-2" />
          <h1 className="text-2xl font-bold">Daily Check-In</h1>
          <p className="text-blue-100">Hello, {user.name}!</p>
          {user.location && <p className="text-blue-200 text-sm mt-1">{user.location}</p>}
        </div>

        <div className="p-6 space-y-4">
          {emergencyFeedback && (
            <div className="bg-green-100 border border-green-300 text-green-800 px-4 py-3 rounded-xl">
              {emergencyFeedback}
            </div>
          )}

          {hasCheckedInToday ? (
            <div className="bg-green-100 border-2 border-green-300 rounded-xl p-4 text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-2" />
              <h2 className="text-xl font-bold text-green-800">You're all set for today!</h2>
              {lastCheckInTime && <p className="text-green-700">Last check-in: {lastCheckInTime}</p>}
              <p className="text-sm text-green-600 mt-2">Streak: {user.streak} days</p>
            </div>
          ) : (
            <div className="bg-yellow-100 border-2 border-yellow-300 rounded-xl p-4 text-center">
              <Clock className="w-16 h-16 text-yellow-600 mx-auto mb-2" />
              <h2 className="text-xl font-bold text-yellow-800">Ready to check in?</h2>
              {typeof hoursSinceLastCheckIn === 'number' && (
                <p className="text-yellow-700">Last check-in: {hoursSinceLastCheckIn} hours ago</p>
              )}
            </div>
          )}

          <button
            onClick={onCheckIn}
            disabled={hasCheckedInToday}
            className={`w-full py-6 px-8 rounded-xl text-2xl font-bold transition-all ${
              hasCheckedInToday
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-green-500 hover:bg-green-600 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-1'
            }`}
          >
            {hasCheckedInToday ? '✓ Checked In Today' : "I'm Doing Well"}
          </button>

          <button
            onClick={() => setShowEmergency(true)}
            className="w-full py-4 px-8 rounded-xl text-xl font-bold bg-red-500 hover:bg-red-600 text-white shadow-lg transition-all hover:shadow-xl"
          >
            🚨 Need Help Now
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => onNavigate(VIEWS.CONTACTS)}
              className="flex flex-col items-center p-4 bg-blue-100 hover:bg-blue-200 rounded-xl transition-colors"
            >
              <Phone className="w-8 h-8 text-blue-600 mb-1" />
              <span className="text-blue-800 font-medium">My Contacts</span>
            </button>
            <button
              onClick={() => onNavigate(VIEWS.HISTORY)}
              className="flex flex-col items-center p-4 bg-purple-100 hover:bg-purple-200 rounded-xl transition-colors"
            >
              <Clock className="w-8 h-8 text-purple-600 mb-1" />
              <span className="text-purple-800 font-medium">Check-in History</span>
            </button>
          </div>

          {isAdmin && (
            <button
              onClick={() => onNavigate(VIEWS.DASHBOARD)}
              className="w-full flex items-center justify-center p-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl transition-all shadow-lg hover:shadow-xl"
            >
              <BarChart3 className="w-6 h-6 mr-2" />
              <span className="font-bold text-lg">View Dashboard</span>
            </button>
          )}
        </div>

        {showEmergency && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4">
              <div className="text-center">
                <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-gray-800 mb-2">Need Emergency Help?</h2>
                <p className="text-gray-600">We will alert your circle with your current location.</p>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-start space-x-3">
                <MapPin className="w-6 h-6 text-blue-500 mt-1" />
                <div>
                  <p className="text-sm text-blue-800 font-medium">Live location</p>
                  <p className="text-sm text-blue-700">{locationSummary}</p>
                  <button
                    type="button"
                    onClick={requestLocation}
                    className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                    disabled={isRequestingLocation}
                  >
                    {isRequestingLocation ? 'Refreshing...' : 'Refresh location'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Add a note (optional)</label>
                <textarea
                  value={emergencyNote}
                  onChange={(event) => setEmergencyNote(event.target.value)}
                  rows={3}
                  className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-400 focus:border-transparent"
                  placeholder="Describe the emergency..."
                ></textarea>
              </div>

              {emergencyError && (
                <div className="bg-red-100 border border-red-300 text-red-700 px-3 py-2 rounded-lg text-sm">
                  {emergencyError}
                </div>
              )}

              <div className="space-y-3">
                <button
                  onClick={handleEmergencyConfirm}
                  disabled={isSendingEmergency}
                  className={`w-full py-4 rounded-xl font-bold text-lg text-white transition-all ${
                    isSendingEmergency
                      ? 'bg-red-300 cursor-wait'
                      : 'bg-red-500 hover:bg-red-600 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {isSendingEmergency ? 'Sending alert...' : 'Yes, Send Alert'}
                </button>
                <button
                  onClick={() => setShowEmergency(false)}
                  disabled={isSendingEmergency}
                  className="w-full py-4 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
