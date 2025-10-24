import { useMemo } from 'react';
import { BarChart3, Calendar, CheckCircle, Clock, LogOut, Phone, TrendingUp, Users } from 'lucide-react';

import type { UserProfile } from '../types';

interface DashboardViewProps {
  user: UserProfile;
  checkInHistory: Date[];
  currentUserName: string;
  onLogout: () => void;
  onBackToHome: () => void;
}

export function DashboardView({
  user,
  checkInHistory,
  currentUserName,
  onLogout,
  onBackToHome,
}: DashboardViewProps) {
  const weeklyCheckIns = useMemo(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return checkInHistory.filter((date) => new Date(date) > weekAgo).length;
  }, [checkInHistory]);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
              <p className="text-gray-600">Welcome back, {currentUserName}</p>
              {user.location && <p className="text-gray-400 text-sm">Location: {user.location}</p>}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={onBackToHome}
                className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
              >
                Back to Home
              </button>
              <button
                onClick={onLogout}
                className="flex items-center px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-2xl font-bold text-green-600">{user.totalCheckIns}</span>
            </div>
            <h3 className="font-semibold text-gray-800">Total Check-ins</h3>
            <p className="text-sm text-gray-600">All time</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-2xl font-bold text-blue-600">{user.streak}</span>
            </div>
            <h3 className="font-semibold text-gray-800">Current Streak</h3>
            <p className="text-sm text-gray-600">Days in a row</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-purple-100 p-3 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-2xl font-bold text-purple-600">{weeklyCheckIns}/7</span>
            </div>
            <h3 className="font-semibold text-gray-800">This Week</h3>
            <p className="text-sm text-gray-600">Check-ins completed</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-orange-100 p-3 rounded-lg">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
              <span className="text-2xl font-bold text-orange-600">{user.contacts.length}</span>
            </div>
            <h3 className="font-semibold text-gray-800">Emergency Contacts</h3>
            <p className="text-sm text-gray-600">Available 24/7</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Weekly Activity
            </h3>
            <div className="space-y-3">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                const hasActivity = index < weeklyCheckIns;
                return (
                  <div key={day} className="flex items-center space-x-3">
                    <span className="w-8 text-sm text-gray-600">{day}</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${hasActivity ? 'bg-green-500' : 'bg-gray-200'}`}
                        style={{ width: hasActivity ? '100%' : '0%' }}
                      ></div>
                    </div>
                    {hasActivity && <CheckCircle className="w-4 h-4 text-green-500" />}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Recent Check-ins
            </h3>
            <div className="space-y-3">
              {checkInHistory.slice(0, 5).map((checkIn, index) => (
                <div key={`${checkIn}-${index}`} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">Check-in completed</p>
                    <p className="text-sm text-gray-600">
                      {new Date(checkIn).toLocaleDateString()} at {new Date(checkIn).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Phone className="w-5 h-5 mr-2" />
            Emergency Contacts
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {user.contacts.map((contact, index) => (
              <div key={`${contact.phone}-${index}`} className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-bold text-blue-800">{contact.name}</h4>
                <p className="text-blue-600">{contact.phone}</p>
                <div className="mt-2">
                  <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded-full">Active</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
