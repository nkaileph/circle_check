import { useCallback, useState, type ChangeEvent } from 'react';
import { Plus, X } from 'lucide-react';

import type { EmergencyContact } from '../types';

interface ContactsViewProps {
  contacts: EmergencyContact[];
  onRemoveContact: (index: number) => void;
  onAddContact: (contact: EmergencyContact) => void;
  onBack: () => void;
}

export function ContactsView({ contacts, onRemoveContact, onAddContact, onBack }: ContactsViewProps) {
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState<EmergencyContact>({ name: '', phone: '' });

  const handleAddContact = useCallback(() => {
    if (!newContact.name || !newContact.phone) {
      return;
    }

    onAddContact({ ...newContact });
    setNewContact({ name: '', phone: '' });
    setShowAddContact(false);
  }, [newContact, onAddContact]);

  const handleCloseModal = useCallback(() => {
    setShowAddContact(false);
    setNewContact({ name: '', phone: '' });
  }, []);

  const handleFieldChange = useCallback((field: keyof EmergencyContact) => {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;
      setNewContact((prev) => ({ ...prev, [field]: value }));
    };
  }, []);

  return (
    <div className="min-h-screen bg-blue-50 p-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-blue-600 text-white p-4 flex items-center">
          <button onClick={onBack} className="mr-4 p-2 hover:bg-blue-700 rounded-lg">
            ←
          </button>
          <h1 className="text-xl font-bold">Emergency Contacts</h1>
        </div>

        <div className="p-6">
          {contacts.map((contact, index) => (
            <div key={`${contact.phone}-${index}`} className="bg-gray-50 rounded-xl p-4 mb-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-gray-800">{contact.name}</h3>
                <p className="text-gray-600">{contact.phone}</p>
              </div>
              <button
                onClick={() => onRemoveContact(index)}
                className="p-2 text-red-500 hover:bg-red-100 rounded-lg"
                aria-label={`Remove ${contact.name}`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ))}

          <button
            onClick={() => setShowAddContact(true)}
            className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors flex items-center justify-center"
          >
            <Plus className="w-6 h-6 mr-2" />
            Add Contact
          </button>
        </div>
      </div>

      {showAddContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h2 className="text-xl font-bold mb-4">Add Emergency Contact</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Contact Name"
                value={newContact.name}
                onChange={handleFieldChange('name')}
                className="w-full p-3 border border-gray-300 rounded-lg text-lg"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={newContact.phone}
                onChange={handleFieldChange('phone')}
                className="w-full p-3 border border-gray-300 rounded-lg text-lg"
              />
              <div className="flex space-x-3">
                <button
                  onClick={handleAddContact}
                  className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-bold"
                >
                  Add Contact
                </button>
                <button
                  onClick={handleCloseModal}
                  className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
