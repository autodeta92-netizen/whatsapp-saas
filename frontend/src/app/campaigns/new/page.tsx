'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient } from '@/lib/api-client';
import { useUIStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Megaphone, Info, Search, Loader2, AlertCircle } from 'lucide-react';

interface Contact {
  id: number;
  name: string | null;
  phone: string;
  optOut: boolean;
}

export default function NewCampaignPage() {
  const [name, setName] = useState('');
  const [template, setTemplate] = useState('');
  const [type, setType] = useState('instant');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContactIds, setSelectedContactIds] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [contactsError, setContactsError] = useState<string | null>(null);
  const router = useRouter();
  const addToast = useUIStore((state) => state.addToast);

  const getErrorMessage = (error: unknown) =>
    error instanceof Error ? error.message : 'Failed to create campaign';

  const previewMessage = template || 'Your message will appear here...';

  const fetchContacts = useCallback(async () => {
    setIsBootstrapping(true);
    setContactsError(null);

    try {
      const response = await apiClient.get<Contact[]>('/contacts');
      const eligibleContacts = (response.data ?? []).filter((contact) => !contact.optOut);
      setContacts(eligibleContacts);
      setSelectedContactIds(eligibleContacts.map((contact) => contact.id));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load contacts for campaign targeting';
      setContactsError(message);
      addToast('error', message);
    } finally {
      setIsBootstrapping(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return contacts;
    }

    return contacts.filter((contact) => {
      const haystack = `${contact.name || ''} ${contact.phone}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [contacts, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      addToast('error', 'Campaign name is required');
      return;
    }
    if (!template.trim()) {
      addToast('error', 'Message template is required');
      return;
    }

    if (selectedContactIds.length === 0) {
      addToast('error', 'Select at least one contact');
      return;
    }

    setIsLoading(true);
    try {
      await apiClient.post('/campaigns', {
        name: name.trim(),
        template: template.trim(),
        type,
        contactIds: selectedContactIds,
      });
      addToast('success', 'Campaign created successfully!');
      router.push('/campaigns');
    } catch (error: unknown) {
      addToast('error', getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Campaigns
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create Campaign</h1>
        <p className="text-gray-500 mt-1">Set up a new messaging campaign for your contacts</p>
      </div>

      <form onSubmit={handleCreate} className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-green-600" />
              Campaign Details
            </CardTitle>
            <CardDescription>Basic information about your campaign</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Campaign Name <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="e.g. Summer Sale Promotion"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Campaign Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                disabled={isLoading}
              >
                <option value="instant">Instant</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message Template <span className="text-red-500">*</span>
              </label>
              <textarea
                className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm min-h-[120px] resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Hi {{name}}, we have an exciting offer for you..."
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                disabled={isLoading}
              />
              <p className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                <Info className="h-3 w-3" />
                Use <code className="bg-gray-100 px-1 rounded">{'{{name}}'}</code> to personalize with contact name
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700">Audience</label>
                <span className="text-xs text-gray-400">{selectedContactIds.length} selected</span>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search contacts"
                  className="pl-9"
                />
              </div>
              <div className="flex items-center gap-2 text-sm">
                <button
                  type="button"
                  className="rounded-full bg-gray-100 px-3 py-1 text-gray-600"
                  onClick={() => setSelectedContactIds(contacts.map((contact) => contact.id))}
                >
                  Select all
                </button>
                <button
                  type="button"
                  className="rounded-full bg-gray-100 px-3 py-1 text-gray-600"
                  onClick={() => setSelectedContactIds([])}
                >
                  Clear
                </button>
              </div>
              <div className="max-h-64 space-y-2 overflow-y-auto rounded-2xl border border-gray-200 bg-gray-50 p-3">
                {isBootstrapping ? (
                  <div className="text-sm text-gray-400">Loading contacts...</div>
                ) : contactsError ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      {contactsError}
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={fetchContacts}>Retry</Button>
                  </div>
                ) : contacts.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300 bg-white px-3 py-5 text-sm text-gray-500">
                    No eligible contacts yet. Upload contacts first to start a campaign.
                  </div>
                ) : filteredContacts.length === 0 ? (
                  <div className="text-sm text-gray-400">No matching contacts</div>
                ) : (
                  filteredContacts.map((contact) => {
                    const selected = selectedContactIds.includes(contact.id);
                    return (
                      <label
                        key={contact.id}
                        className="flex items-center justify-between rounded-xl bg-white px-3 py-2 shadow-sm"
                      >
                        <div>
                          <div className="text-sm font-medium text-gray-800">{contact.name || 'Unnamed contact'}</div>
                          <div className="text-xs text-gray-400">{contact.phone}</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => {
                            setSelectedContactIds((current) =>
                              selected
                                ? current.filter((id) => id !== contact.id)
                                : [...current, contact.id],
                            );
                          }}
                        />
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card className="border-0 shadow-sm lg:sticky lg:top-6 lg:self-start">
          <CardHeader>
            <CardTitle className="text-lg">Message Preview</CardTitle>
            <CardDescription>How your message will appear</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mx-auto max-w-xs rounded-[1.5rem] border border-gray-200 bg-gray-100 p-3">
              <div className="rounded-xl bg-[#dcf8c6] px-4 py-3 text-sm text-gray-800 shadow-sm whitespace-pre-wrap">
                {previewMessage.replace('{{name}}', 'John')}
              </div>
              <p className="mt-2 text-right text-xs text-gray-500">Preview bubble</p>
            </div>

            <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-800">
              <div className="font-medium">Selected audience</div>
              <div className="mt-1 text-2xl font-semibold">{selectedContactIds.length}</div>
              <div className="text-xs text-emerald-700">contacts will receive this campaign</div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="mt-5 w-full bg-green-600 hover:bg-green-700"
            >
              {isLoading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating campaign...
                </span>
              ) : (
                'Create Campaign'
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="flex gap-3 lg:col-span-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="bg-green-600 hover:bg-green-700">
            {isLoading ? 'Creating...' : 'Create Campaign'}
          </Button>
        </div>
      </form>
    </div>
  );
}