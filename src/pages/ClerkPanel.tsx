import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ClipboardList,
  ImagePlus,
  Megaphone,
  Pencil,
  Trash2,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useSchool } from '../context/SchoolContext';
import { AppRoute, GalleryItem, NoticeItem, SchoolEvent } from '../types';

interface ClerkPanelProps {
  onNavigate: (route: AppRoute) => void;
}

type ClerkTab = 'notices' | 'events' | 'gallery';

export const ClerkPanel: React.FC<ClerkPanelProps> = ({ onNavigate }) => {
  const {
    notices,
    addNotice,
    updateNotice,
    deleteNotice,
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    gallery,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
    pushToast,
  } = useSchool();

  const [tab, setTab] = useState<ClerkTab>('notices');

  // Notice state
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [nTitle, setNTitle] = useState('');
  const [nCategory, setNCategory] = useState<NoticeItem['category']>('Circular');
  const [nDate, setNDate] = useState('20 Dec 2026');
  const [nSummary, setNSummary] = useState('');

  // Event state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eTitle, setETitle] = useState('');
  const [eDate, setEDate] = useState('28 Jan 2027');
  const [eVenue, setEVenue] = useState('');
  const [eCategory, setECategory] = useState<SchoolEvent['category']>('Academic');
  const [eDesc, setEDesc] = useState('');

  // Gallery state
  const [gTitle, setGTitle] = useState('');
  const [gCaption, setGCaption] = useState('');
  const [gCategory, setGCategory] = useState<GalleryItem['category']>('Campus');
  const [gUrl, setGUrl] = useState('');
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);

  const handleNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nTitle.trim() || !nSummary.trim()) return;
    if (editingNoticeId) {
      updateNotice(editingNoticeId, {
        title: nTitle.trim(),
        category: nCategory,
        date: nDate,
        summary: nSummary.trim(),
      });
      pushToast({ type: 'success', title: 'Notice updated live on public website' });
      setEditingNoticeId(null);
    } else {
      addNotice({
        title: nTitle.trim(),
        category: nCategory,
        date: nDate,
        summary: nSummary.trim(),
      });
      pushToast({ type: 'success', title: 'Notice published live to ticker & board' });
    }
    setNTitle('');
    setNSummary('');
  };

  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eTitle.trim() || !eVenue.trim()) return;
    if (editingEventId) {
      updateEvent(editingEventId, {
        title: eTitle.trim(),
        date: eDate,
        venue: eVenue.trim(),
        category: eCategory,
        description: eDesc.trim(),
      });
      pushToast({ type: 'success', title: 'Event updated' });
      setEditingEventId(null);
    } else {
      addEvent({
        title: eTitle.trim(),
        date: eDate,
        venue: eVenue.trim(),
        category: eCategory,
        description: eDesc.trim(),
      });
      pushToast({ type: 'success', title: 'School event published' });
    }
    setETitle('');
    setEVenue('');
    setEDesc('');
  };

  const handleGalleryFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setGUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleGallerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gTitle.trim() || !gUrl.trim()) {
      pushToast({
        type: 'error',
        title: 'Photo & title required',
        description: 'Enter an image URL or upload a photo file first.',
      });
      return;
    }
    if (editingGalleryId) {
      updateGalleryItem(editingGalleryId, {
        title: gTitle.trim(),
        caption: gCaption.trim(),
        category: gCategory,
        url: gUrl.trim(),
      });
      pushToast({ type: 'success', title: 'Gallery photo updated' });
      setEditingGalleryId(null);
    } else {
      addGalleryItem({
        title: gTitle.trim(),
        caption: gCaption.trim() || 'Campus snapshot uploaded by the office desk.',
        category: gCategory,
        url: gUrl.trim(),
      });
      pushToast({ type: 'success', title: 'Photo added to public homepage carousel' });
    }
    setGTitle('');
    setGCaption('');
    setGUrl('');
  };

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-slate-900 islamic-pattern-light">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => onNavigate('public')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Public Site
          </button>
          <div className="h-5 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2 min-w-0">
            <ClipboardList className="w-5 h-5 text-[#062C22] shrink-0 hidden sm:block" />
            <h1 className="font-display text-base sm:text-lg font-semibold truncate">
              Clerk Office Desk — Notices, Events & Gallery
            </h1>
          </div>
        </div>
        <span className="text-xs font-mono text-slate-500 hidden md:block whitespace-nowrap">
          CLERK-001 · Restricted Access
        </span>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900">
          Access is strictly limited to Notice Board, Events, and Gallery management. Fee records, user IDs, and system settings are hidden from this role.
        </div>

        {/* Restricted 3-Tab Switcher */}
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl w-fit">
          {[
            { id: 'notices' as ClerkTab, label: 'Notice Board', icon: Megaphone },
            { id: 'events' as ClerkTab, label: 'Events', icon: Calendar },
            { id: 'gallery' as ClerkTab, label: 'Gallery', icon: ImagePlus },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 active:scale-[0.97] cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#062C22] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div key={tab} className="tab-panel-enter">
        {/* 1. NOTICE BOARD */}
        {tab === 'notices' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleNoticeSubmit}
              className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-semibold">
                {editingNoticeId ? 'Edit Public Notice' : 'Post Public Notice'}
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
                <input
                  value={nTitle}
                  onChange={(e) => setNTitle(e.target.value)}
                  placeholder="Holiday or exam notice title"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={nCategory}
                    onChange={(e) => setNCategory(e.target.value as NoticeItem['category'])}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option>Circular</option>
                    <option>Examination</option>
                    <option>Admission</option>
                    <option>Holiday</option>
                    <option>General</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    value={nDate}
                    onChange={(e) => setNDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Summary *</label>
                <textarea
                  rows={4}
                  value={nSummary}
                  onChange={(e) => setNSummary(e.target.value)}
                  placeholder="Full notice details shown to parents..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {editingNoticeId ? 'Update Notice' : 'Publish Notice'}
                </button>
                {editingNoticeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoticeId(null);
                      setNTitle('');
                      setNSummary('');
                    }}
                    className="px-3 py-2 border border-slate-300 text-xs rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
              {notices.map((notice) => (
                <div key={notice.id} className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      {notice.category} · {notice.date}
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{notice.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notice.summary}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setEditingNoticeId(notice.id);
                        setNTitle(notice.title);
                        setNCategory(notice.category);
                        setNDate(notice.date);
                        setNSummary(notice.summary);
                      }}
                      className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
                      aria-label="Edit notice"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        deleteNotice(notice.id);
                        pushToast({ type: 'info', title: 'Notice deleted' });
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label="Delete notice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. EVENTS */}
        {tab === 'events' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleEventSubmit}
              className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-semibold">
                {editingEventId ? 'Edit School Event' : 'Add School Event'}
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Title *
                </label>
                <input
                  value={eTitle}
                  onChange={(e) => setETitle(e.target.value)}
                  placeholder="Annual Prize Distribution"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    value={eDate}
                    onChange={(e) => setEDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={eCategory}
                    onChange={(e) => setECategory(e.target.value as SchoolEvent['category'])}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option>Academic</option>
                    <option>Cultural</option>
                    <option>Sports</option>
                    <option>PTM</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Venue *</label>
                <input
                  value={eVenue}
                  onChange={(e) => setEVenue(e.target.value)}
                  placeholder="Main School Auditorium"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={eDesc}
                  onChange={(e) => setEDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                {editingEventId ? 'Save Event' : 'Add Event'}
              </button>
            </form>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
              {events.map((evt) => (
                <div key={evt.id} className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      {evt.date} · {evt.category} · {evt.venue}
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{evt.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{evt.description}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setEditingEventId(evt.id);
                        setETitle(evt.title);
                        setEDate(evt.date);
                        setEVenue(evt.venue);
                        setECategory(evt.category);
                        setEDesc(evt.description);
                      }}
                      className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                      aria-label="Edit event"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        deleteEvent(evt.id);
                        pushToast({ type: 'info', title: 'Event removed' });
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label="Delete event"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. GALLERY */}
        {tab === 'gallery' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleGallerySubmit}
              className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-semibold">
                {editingGalleryId ? 'Edit Photo Caption' : 'Upload Gallery Photo'}
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Photo Title *
                </label>
                <input
                  value={gTitle}
                  onChange={(e) => setGTitle(e.target.value)}
                  placeholder="Science Exhibition 2026"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={gCategory}
                  onChange={(e) => setGCategory(e.target.value as GalleryItem['category'])}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option>Campus</option>
                  <option>Labs</option>
                  <option>Library</option>
                  <option>Classrooms</option>
                  <option>Sports</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Image URL
                </label>
                <input
                  value={gUrl}
                  onChange={(e) => setGUrl(e.target.value)}
                  placeholder="https://... or upload below"
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Or Choose File from Computer
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryFile}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:text-slate-700 file:font-semibold"
                />
              </div>
              {gUrl && (
                <div className="aspect-[16/10] rounded-lg overflow-hidden border border-slate-200">
                  <SafeImage src={gUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Caption</label>
                <textarea
                  rows={2}
                  value={gCaption}
                  onChange={(e) => setGCaption(e.target.value)}
                  placeholder="Short description shown on carousel"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#062C22] hover:bg-[#0A4032] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                {editingGalleryId ? 'Save Changes' : 'Add to Gallery'}
              </button>
            </form>

            <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col card-lift"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <SafeImage
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-slate-500">
                        {item.category} · {item.dateAdded}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{item.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.caption}</p>
                    </div>
                    <div className="flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2">
                      <button
                        onClick={() => {
                          setEditingGalleryId(item.id);
                          setGTitle(item.title);
                          setGCaption(item.caption);
                          setGCategory(item.category);
                          setGUrl(item.url);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          deleteGalleryItem(item.id);
                          pushToast({ type: 'info', title: 'Photo deleted from gallery' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-red-200 text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </main>
    </div>
  );
};
