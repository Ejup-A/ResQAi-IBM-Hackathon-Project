// ============================================================================
// RESQ AI - Settings Page
// User settings and preferences
// ============================================================================

import { useState } from 'react';
import { MainLayout } from '../components/layout/MainLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuthStore } from '../store/authStore';
import { User, Mail, Phone, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

// ============================================================================
// COMPONENT
// ============================================================================

export const Settings = () => {
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    toast.success('Settings saved successfully');
    setIsEditing(false);
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-gray-400 mt-1">Manage your account and preferences</p>
        </div>

        {/* Profile Information */}
        <Card variant="glass">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Profile Information</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? 'Cancel' : 'Edit'}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                label="Full Name"
                leftIcon={<User className="w-5 h-5" />}
                value={user?.fullName || ''}
                disabled={!isEditing}
              />

              <Input
                label="Username"
                leftIcon={<User className="w-5 h-5" />}
                value={user?.username || ''}
                disabled
              />

              <Input
                label="Email"
                type="email"
                leftIcon={<Mail className="w-5 h-5" />}
                value={user?.email || ''}
                disabled={!isEditing}
              />

              <Input
                label="Phone Number"
                type="tel"
                leftIcon={<Phone className="w-5 h-5" />}
                value={user?.phoneNumber || ''}
                disabled={!isEditing}
              />

              <Input
                label="Role"
                leftIcon={<Shield className="w-5 h-5" />}
                value={user?.role || ''}
                disabled
              />

              {isEditing && (
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="ghost" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave}>Save Changes</Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Account Security */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Account Security</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-white mb-2">Password</h4>
                <p className="text-sm text-gray-400 mb-3">
                  Change your password to keep your account secure
                </p>
                <Button variant="outline" size="sm">
                  Change Password
                </Button>
              </div>

              <div className="pt-4 border-t border-gray-700">
                <h4 className="text-sm font-semibold text-white mb-2">
                  Two-Factor Authentication
                </h4>
                <p className="text-sm text-gray-400 mb-3">
                  Add an extra layer of security to your account
                </p>
                <Button variant="outline" size="sm">
                  Enable 2FA
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-white">Email Notifications</h4>
                  <p className="text-sm text-gray-400">
                    Receive email updates about incidents
                  </p>
                </div>
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded bg-gray-700 border-gray-600"
                  defaultChecked
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-white">Push Notifications</h4>
                  <p className="text-sm text-gray-400">
                    Get real-time alerts for critical incidents
                  </p>
                </div>
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded bg-gray-700 border-gray-600"
                  defaultChecked
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-white">SMS Alerts</h4>
                  <p className="text-sm text-gray-400">
                    Receive SMS for emergency situations
                  </p>
                </div>
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded bg-gray-700 border-gray-600"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="text-red-400">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-white mb-2">Delete Account</h4>
                <p className="text-sm text-gray-400 mb-3">
                  Permanently delete your account and all associated data
                </p>
                <Button variant="danger" size="sm">
                  Delete Account
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

// Made with Bob
