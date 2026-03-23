'use client';

import { useCallback, useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api-client';
import { useUIStore } from '@/lib/store';
import { Users, Upload, Phone, Mail, Tag, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { m } from 'framer-motion';
import { MotionCard, MotionEmptyState } from '@/components/ui/motion';

interface Contact {
  id: number;
  name: string | null;
  phone: string;
  email: string | null;
  tags: string[];
  optOut: boolean;
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSummary, setUploadSummary] = useState<{ queued: number; duplicates: number; processedRows: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addToast = useUIStore((state) => state.addToast);

  const getErrorMessage = (error: unknown) =>
    error instanceof Error ? error.message : 'Upload failed. Please try again.';

  const fetchContacts = useCallback(async () => {
    setError(null);
    try {
      const res = await apiClient.get<Contact[]>('/contacts');
      setContacts(res.data ?? []);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load contacts';
      setError(message);
      addToast('error', message);
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      addToast('error', 'Please upload a CSV file');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadSummary(null);

    // Simulate progress
    const interval = setInterval(() => {
      setUploadProgress((p) => Math.min(p + 15, 85));
    }, 200);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<{ queued: number; duplicates: number; processedRows: number }>('/contacts/upload', formData);

      clearInterval(interval);
      setUploadProgress(100);
      setUploadSummary(response.data ?? null);
      addToast('success', 'Contacts uploaded successfully. Background import started.');
      setTimeout(() => {
        setUploadProgress(0);
        fetchContacts();
      }, 1500);
    } catch (error: unknown) {
      clearInterval(interval);
      setUploadProgress(0);
      addToast('error', getErrorMessage(error));
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Contacts</h1>
          <p className="text-gray-500 mt-1">{contacts.length} contacts in your organization</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleUpload}
            className="hidden"
            id="csv-upload"
            disabled={isUploading}
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="bg-green-600 hover:bg-green-700 gap-2"
          >
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {isUploading ? 'Uploading...' : 'Upload CSV'}
          </Button>
        </div>
      </div>

      {/* Upload progress */}
      {isUploading && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700 mb-2">Uploading contacts...</p>
          <Progress value={uploadProgress} className="h-2" />
        </div>
      )}

      {uploadSummary && !isUploading && (
        <m.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="mb-6 grid gap-3 rounded-2xl border border-emerald-100 bg-white/90 p-4 shadow-sm md:grid-cols-3"
        >
          <div className="md:col-span-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <m.span initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2 }}>
              <CheckCircle2 className="h-4 w-4" />
            </m.span>
            Upload complete. Contacts are being processed in the background.
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-gray-400">Rows processed</div>
            <div className="mt-1 text-2xl font-semibold text-gray-900">{uploadSummary.processedRows}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-gray-400">Queued for import</div>
            <div className="mt-1 text-2xl font-semibold text-emerald-700">{uploadSummary.queued}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-gray-400">Skipped duplicates</div>
            <div className="mt-1 text-2xl font-semibold text-amber-600">{uploadSummary.duplicates}</div>
          </div>
        </m.div>
      )}

      {/* CSV format hint */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300">
        <p className="text-sm text-gray-500">
          <strong>CSV Format:</strong> Your CSV should have columns:{' '}
          <code className="bg-gray-100 px-1 rounded">name, phone, email</code>
        </p>
      </div>

      {/* Contacts list */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 text-red-700">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <h3 className="text-base font-semibold">Could not load contacts</h3>
                <p className="mt-1 text-sm text-red-600">{error}</p>
              </div>
            </div>
            <Button variant="outline" onClick={fetchContacts}>Retry</Button>
          </div>
        </div>
      ) : contacts.length === 0 ? (
        <MotionEmptyState>
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Users className="h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700">No contacts yet</h3>
            <p className="text-gray-400 mt-2 max-w-sm">
              Upload your first CSV and start building your outreach engine.
            </p>
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 bg-green-600 hover:bg-green-700 gap-2"
            >
              <Upload className="h-4 w-4" />
              Upload contacts
            </Button>
          </div>
        </MotionEmptyState>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-3 text-left font-medium">Name</th>
                  <th className="px-5 py-3 text-left font-medium">Phone</th>
                  <th className="px-5 py-3 text-left font-medium">Email</th>
                  <th className="px-5 py-3 text-left font-medium">Tags</th>
                  <th className="px-5 py-3 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id} className="border-t border-gray-100">
                    <td className="px-5 py-4 font-medium text-gray-900">{contact.name || 'Unknown'}</td>
                    <td className="px-5 py-4 text-gray-700">{contact.phone}</td>
                    <td className="px-5 py-4 text-gray-600">{contact.email || '-'}</td>
                    <td className="px-5 py-4">
                      {contact.tags?.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {contact.tags.map((tag) => (
                            <Badge key={tag} variant="secondary">{tag}</Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {contact.optOut ? <Badge variant="destructive">Opted Out</Badge> : <Badge variant="success">Active</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-4 md:hidden">
            {contacts.map((contact, index) => (
              <MotionCard
                key={contact.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.03, ease: 'easeOut' }}
              >
                <Card className="border-0 shadow-sm hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold">
                      {contact.name || 'Unknown'}
                    </CardTitle>
                    {contact.optOut ? <Badge variant="destructive">Opted Out</Badge> : <Badge variant="success">Active</Badge>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-gray-400" />
                    {contact.phone}
                  </div>
                  {contact.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-gray-400" />
                      {contact.email}
                    </div>
                  )}
                  {contact.tags?.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <Tag className="h-3.5 w-3.5 text-gray-400" />
                      {contact.tags.map((tag) => (
                        <Badge key={tag} variant="secondary">{tag}</Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
                </Card>
              </MotionCard>
            ))}
          </div>
        </>
      )}
    </div>
  );
}