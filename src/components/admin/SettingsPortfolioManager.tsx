'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Trophy, Plus, Pencil, Trash2, ExternalLink, Paperclip } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';
import { supportedLanguages } from '@/i18n/translations';
import { parsePortfolioI18n, getI18nString } from '@/lib/publicSettings';
import type { Language } from '@/i18n/translations';

type PortfolioItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  category: string | null;
  clientName: string | null;
  technologies: string | null;
  projectLink: string | null;
  demoVideo: string | null;
  githubRepo: string | null;
  sortOrder: number;
  visible: boolean;
};

type I18nForm = Record<Language, string>;

const emptyI18n = (): I18nForm => ({
  fr: '',
  en: '',
  de: '',
  zh: '',
});

export default function SettingsPortfolioManager() {
  const { t, language } = useLanguage();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formLang, setFormLang] = useState<Language>('fr');
  const [form, setForm] = useState({
    title: emptyI18n(),
    description: emptyI18n(),
    category: emptyI18n(),
    clientName: emptyI18n(),
    technologies: emptyI18n(),
    imageUrl: '',
    projectLink: '',
    demoVideo: '',
    githubRepo: '',
    sortOrder: 0,
    visible: true,
  });
  const [demoVideoFile, setDemoVideoFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const load = () =>
    fetch('/api/portfolio?all=true')
      .then((r) => r.json())
      .then((data: PortfolioItem[]) => {
        setItems(data);
        return data;
      })
      .catch(() => setItems([]));

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const parseField = (val: string | null): I18nForm => {
    const parsed = parsePortfolioI18n(val);
    return {
      fr: parsed.fr ?? '',
      en: parsed.en ?? '',
      de: parsed.de ?? '',
      zh: parsed.zh ?? '',
    };
  };

  const toI18nPayload = (obj: I18nForm) => {
    const r: Record<string, string> = {};
    for (const lang of supportedLanguages) {
      if (obj[lang.code as Language]) r[lang.code] = obj[lang.code as Language];
    }
    return Object.keys(r).length ? r : { fr: obj.fr || '' };
  };

  const handleCreate = async () => {
    const hasTitle = Object.values(form.title).some(Boolean);
    const hasDesc = Object.values(form.description).some(Boolean);
    if (!hasTitle || !hasDesc) {
      toast.error(t('admin.settings.portfolioAddError'));
      return;
    }
    try {
      let imageUrl: string | null = form.imageUrl?.trim() || null;
      if (imageFile) {
        const fd = new FormData();
        fd.append('image', imageFile);
        const upImg = await fetch('/api/portfolio/upload-image', { method: 'POST', body: fd });
        if (!upImg.ok) {
          const err = await upImg.json().catch(() => ({}));
          throw new Error(err.error || 'Image upload failed');
        }
        const { path } = await upImg.json();
        imageUrl = path;
      }
      let demoVideo: string | null = form.demoVideo?.trim() || null;
      if (demoVideoFile) {
        const fd = new FormData();
        fd.append('video', demoVideoFile);
        const up = await fetch('/api/portfolio/upload-video', { method: 'POST', body: fd });
        if (!up.ok) {
          const err = await up.json().catch(() => ({}));
          throw new Error(err.error || 'Upload failed');
        }
        const { path } = await up.json();
        demoVideo = path;
      }
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: toI18nPayload(form.title),
          description: toI18nPayload(form.description),
          imageUrl,
          category: form.category.fr?.trim() || Object.values(form.category).some((v) => (v || '').trim()) ? toI18nPayload(form.category) : null,
          clientName: form.clientName.fr?.trim() || Object.values(form.clientName).some((v) => (v || '').trim()) ? toI18nPayload(form.clientName) : null,
          technologies: form.technologies.fr?.trim() || Object.values(form.technologies).some((v) => (v || '').trim()) ? toI18nPayload(form.technologies) : null,
          projectLink: form.projectLink?.trim() || null,
          demoVideo,
          githubRepo: form.githubRepo?.trim() || null,
          sortOrder: form.sortOrder ?? items.length,
          visible: form.visible ?? true,
        }),
      });
      if (!res.ok) throw new Error('Error');
      toast.success(t('admin.settings.portfolioAdded'));
      setForm({
        title: emptyI18n(),
        description: emptyI18n(),
        category: emptyI18n(),
        clientName: emptyI18n(),
        technologies: emptyI18n(),
        imageUrl: '',
        projectLink: '',
        demoVideo: '',
        githubRepo: '',
        sortOrder: items.length,
        visible: true,
      });
      setDemoVideoFile(null);
      setImageFile(null);
      setShowForm(false);
      load();
    } catch (e: any) {
      toast.error(e?.message || t('admin.settings.portfolioCreateError'));
    }
  };

  const handleUpdate = async (id: string, data: Partial<PortfolioItem>) => {
    const payload: Record<string, unknown> = { ...data };
    if (data.title !== undefined && typeof data.title === 'object') payload.title = data.title;
    if (data.description !== undefined && typeof data.description === 'object') payload.description = data.description;
    if (data.category !== undefined && typeof data.category === 'object') payload.category = data.category;
    if (data.clientName !== undefined && typeof data.clientName === 'object') payload.clientName = data.clientName;
    if (data.technologies !== undefined && typeof data.technologies === 'object') payload.technologies = data.technologies;
    try {
      const res = await fetch(`/api/portfolio/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Error');
      toast.success(t('admin.settings.portfolioUpdated'));
      setEditing(null);
      load();
    } catch {
      toast.error(t('admin.settings.portfolioUpdateError'));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('admin.settings.portfolioDeleteConfirm'))) return;
    try {
      const res = await fetch(`/api/portfolio/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error');
      toast.success(t('admin.settings.portfolioDeleted'));
      load();
    } catch {
      toast.error(t('admin.settings.portfolioDeleteError'));
    }
  };

  const displayTitle = (item: PortfolioItem) => getI18nString(parsePortfolioI18n(item.title), language);
  const displayDesc = (item: PortfolioItem) => getI18nString(parsePortfolioI18n(item.description), language);
  const displayCategory = (item: PortfolioItem) => item.category ? getI18nString(parsePortfolioI18n(item.category), language) : null;
  const displayClient = (item: PortfolioItem) => item.clientName ? getI18nString(parsePortfolioI18n(item.clientName), language) : null;
  const displayTech = (item: PortfolioItem) => item.technologies ? getI18nString(parsePortfolioI18n(item.technologies), language) : null;

  const editForm = editing ? items.find((i) => i.id === editing) : null;
  const [editFormState, setEditFormState] = useState({
    title: emptyI18n(),
    description: emptyI18n(),
    category: emptyI18n(),
    clientName: emptyI18n(),
    technologies: emptyI18n(),
    imageUrl: '',
    projectLink: '',
    demoVideo: '',
    githubRepo: '',
    sortOrder: 0,
    visible: true,
  });
  const [editDemoVideoFile, setEditDemoVideoFile] = useState<File | null>(null);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editFormLang, setEditFormLang] = useState<Language>('fr');

  useEffect(() => {
    if (!editing) return;
    const item = items.find((i) => i.id === editing);
    if (item) {
      setEditFormState({
        title: parseField(item.title),
        description: parseField(item.description),
        category: parseField(item.category),
        clientName: parseField(item.clientName),
        technologies: parseField(item.technologies),
        imageUrl: item.imageUrl ?? '',
        projectLink: item.projectLink ?? '',
        demoVideo: item.demoVideo ?? '',
        githubRepo: item.githubRepo ?? '',
        sortOrder: item.sortOrder ?? 0,
        visible: item.visible ?? true,
      });
      setEditDemoVideoFile(null);
      setEditImageFile(null);
    }
  }, [editing, items]);

  const handleSaveEdit = async () => {
    if (!editing) return;
    const hasTitle = Object.values(editFormState.title).some(Boolean);
    const hasDesc = Object.values(editFormState.description).some(Boolean);
    if (!hasTitle || !hasDesc) {
      toast.error(t('admin.settings.portfolioAddError'));
      return;
    }
    let imageUrl: string | null = editFormState.imageUrl?.trim() || null;
    if (editImageFile) {
      try {
        const fd = new FormData();
        fd.append('image', editImageFile);
        const upImg = await fetch('/api/portfolio/upload-image', { method: 'POST', body: fd });
        if (!upImg.ok) {
          const err = await upImg.json().catch(() => ({}));
          throw new Error(err.error || 'Image upload failed');
        }
        const { path } = await upImg.json();
        imageUrl = path;
      } catch (e: unknown) {
        const err = e as { message?: string };
        toast.error(err?.message || t('admin.settings.portfolioUpdateError'));
        return;
      }
    }
    let demoVideo: string | null = editFormState.demoVideo?.trim() || null;
    if (editDemoVideoFile) {
      try {
        const fd = new FormData();
        fd.append('video', editDemoVideoFile);
        const up = await fetch('/api/portfolio/upload-video', { method: 'POST', body: fd });
        if (!up.ok) {
          const err = await up.json().catch(() => ({}));
          throw new Error(err.error || 'Upload failed');
        }
        const { path } = await up.json();
        demoVideo = path;
      } catch (e: unknown) {
        const err = e as { message?: string };
        toast.error(err?.message || t('admin.settings.portfolioUpdateError'));
        return;
      }
    }
    await handleUpdate(editing, {
      title: toI18nPayload(editFormState.title) as unknown as PortfolioItem['title'],
      description: toI18nPayload(editFormState.description) as unknown as PortfolioItem['description'],
      category: editFormState.category.fr || Object.values(editFormState.category).some(Boolean) ? (toI18nPayload(editFormState.category) as unknown as string) : null,
      clientName: editFormState.clientName.fr || Object.values(editFormState.clientName).some(Boolean) ? (toI18nPayload(editFormState.clientName) as unknown as string) : null,
      technologies: editFormState.technologies.fr || Object.values(editFormState.technologies).some(Boolean) ? (toI18nPayload(editFormState.technologies) as unknown as string) : null,
      imageUrl: imageUrl || null,
      projectLink: editFormState.projectLink || null,
      demoVideo,
      githubRepo: editFormState.githubRepo?.trim() || null,
      sortOrder: editFormState.sortOrder,
      visible: editFormState.visible,
    });
  };

  if (loading) return <div className="loading loading-dots"></div>;

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="card-title flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              {t('admin.settings.portfolioTitle')}
            </h2>
            <p className="text-base-content/70 text-sm mt-1">
              {t('admin.settings.portfolioDesc')}
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary gap-2"
          >
            <Plus className="w-4 h-4" />
            {t('admin.settings.portfolioAdd')}
          </button>
        </div>
        <div className="divider"></div>

        {showForm && (
          <div className="bg-base-200 rounded-box p-4 space-y-3">
            <h3 className="font-semibold">{t('admin.settings.portfolioNew')}</h3>
            <div className="tabs tabs-boxed bg-base-300 p-1">
              {supportedLanguages.map((lang) => (
                <button
                  key={lang.code}
                  className={`tab tab-sm ${formLang === lang.code ? 'tab-active' : ''}`}
                  onClick={() => setFormLang(lang.code as Language)}
                >
                  {lang.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder={t('admin.settings.portfolioProjectTitle')}
              value={form.title[formLang] ?? ''}
              onChange={(e) => setForm({ ...form, title: { ...form.title, [formLang]: e.target.value } })}
            />
            <textarea
              className="textarea textarea-bordered w-full"
              rows={3}
              placeholder={t('admin.settings.portfolioDescription')}
              value={form.description[formLang] ?? ''}
              onChange={(e) => setForm({ ...form, description: { ...form.description, [formLang]: e.target.value } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                className="input input-bordered"
                placeholder={t('admin.settings.portfolioCategory')}
                value={form.category[formLang] ?? ''}
                onChange={(e) => setForm({ ...form, category: { ...form.category, [formLang]: e.target.value } })}
              />
              <input
                type="text"
                className="input input-bordered"
                placeholder={t('admin.settings.portfolioClient')}
                value={form.clientName[formLang] ?? ''}
                onChange={(e) => setForm({ ...form, clientName: { ...form.clientName, [formLang]: e.target.value } })}
              />
            </div>
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder={t('admin.settings.portfolioTechnologies')}
              value={form.technologies[formLang] ?? ''}
              onChange={(e) => setForm({ ...form, technologies: { ...form.technologies, [formLang]: e.target.value } })}
            />
            <div>
              <label className="label text-sm">{t('admin.settings.portfolioImageUrl')}</label>
              <input
                type="url"
                className="input input-bordered w-full mb-2"
                placeholder="https://..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
              <label className="btn btn-outline btn-sm gap-1">
                <Paperclip className="w-4 h-4" />
                {t('admin.settings.portfolioUpload')}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp,.jpg,.jpeg,.png,.gif,.webp"
                  className="hidden"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
            <input
              type="url"
              className="input input-bordered w-full"
              placeholder={t('admin.settings.portfolioProjectLink')}
              value={form.projectLink}
              onChange={(e) => setForm({ ...form, projectLink: e.target.value })}
            />
            <div>
              <label className="label text-sm">{t('admin.settings.portfolioDemoVideo')}</label>
              <input
                type="url"
                className="input input-bordered w-full mb-2"
                placeholder="https://..."
                value={form.demoVideo}
                onChange={(e) => setForm({ ...form, demoVideo: e.target.value })}
              />
              <label className="btn btn-outline btn-sm gap-1">
                <Paperclip className="w-4 h-4" />
                {t('admin.settings.portfolioUpload')}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.ogg,.mov"
                  className="hidden"
                  onChange={(e) => setDemoVideoFile(e.target.files?.[0] ?? null)}
                />
              </label>
              <p className="text-xs text-base-content/60 mt-1">{t('admin.settings.portfolioDemoVideoUpload')}</p>
            </div>
            <input
              type="url"
              className="input input-bordered w-full"
              placeholder={t('admin.settings.portfolioGithubRepo')}
              value={form.githubRepo}
              onChange={(e) => setForm({ ...form, githubRepo: e.target.value })}
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="checkbox checkbox-sm"
                checked={form.visible}
                onChange={(e) => setForm({ ...form, visible: e.target.checked })}
              />
              {t('admin.settings.visible')}
            </label>
            <div className="flex gap-2">
              <button onClick={handleCreate} className="btn btn-primary">
                {t('admin.settings.portfolioCreate')}
              </button>
              <button onClick={() => setShowForm(false)} className="btn btn-ghost">
                {t('admin.settings.portfolioCancel')}
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3 mt-4">
          {items.length === 0 ? (
            <p className="text-base-content/60 text-center py-8">
              {t('admin.settings.portfolioEmpty')}
            </p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="space-y-0">
              <div
                className="flex flex-col sm:flex-row gap-3 p-4 rounded-lg bg-base-200/50 border border-base-300"
              >
                {item.imageUrl && (
                  <div className="w-full sm:w-24 h-24 shrink-0 rounded overflow-hidden bg-base-300">
                    <img
                      src={item.imageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{displayTitle(item)}</span>
                    {displayCategory(item) && (
                      <span className="badge badge-ghost badge-sm">{displayCategory(item)}</span>
                    )}
                    {!item.visible && (
                      <span className="badge badge-warning badge-sm">{t('admin.settings.portfolioHidden')}</span>
                    )}
                  </div>
                  {displayClient(item) && (
                    <p className="text-sm text-base-content/70">{t('portfolio.clientLabel')}: {displayClient(item)}</p>
                  )}
                  <p className="text-sm line-clamp-2">{displayDesc(item)}</p>
                  {displayTech(item) && (
                    <p className="text-xs text-primary mt-1">{displayTech(item)}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <label className="swap">
                    <input
                      type="checkbox"
                      checked={item.visible}
                      onChange={(e) =>
                        handleUpdate(item.id, { visible: e.target.checked })
                      }
                    />
                    <span className="swap-off badge badge-ghost">{t('admin.settings.hidden')}</span>
                    <span className="swap-on badge badge-success">{t('admin.settings.visible')}</span>
                  </label>
                  {item.projectLink && (
                    <a
                      href={item.projectLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm btn-square"
                      title={t('admin.settings.portfolioViewProject')}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {item.demoVideo && (
                    <a
                      href={item.demoVideo.startsWith('http') ? item.demoVideo : item.demoVideo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm btn-square"
                      title="Vidéo démo"
                    >
                      <span className="text-xs font-medium">▶</span>
                    </a>
                  )}
                  {item.githubRepo && (
                    <a
                      href={item.githubRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm btn-square"
                      title="GitHub"
                    >
                      <span className="text-xs font-medium">GH</span>
                    </a>
                  )}
                  <button
                    onClick={() =>
                      setEditing(editing === item.id ? null : item.id)
                    }
                    className={`btn btn-sm btn-square ${editing === item.id ? 'btn-primary' : 'btn-ghost'}`}
                    title={t('admin.settings.portfolioEdit')}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="btn btn-ghost btn-sm btn-square text-error"
                    title={t('admin.settings.portfolioDelete')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {editing === item.id && (
                <div className="bg-base-200 rounded-box p-4 space-y-3 border border-primary/20 -mt-2 mb-2">
                  <h4 className="font-semibold text-sm">{t('admin.settings.portfolioEdit')}: {displayTitle(item)}</h4>
                  <div className="tabs tabs-boxed bg-base-300 p-1">
                    {supportedLanguages.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        className={`tab tab-sm ${editFormLang === lang.code ? 'tab-active' : ''}`}
                        onClick={() => setEditFormLang(lang.code as Language)}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    className="input input-bordered input-sm w-full"
                    placeholder={t('admin.settings.portfolioProjectTitle')}
                    value={editFormState.title[editFormLang] ?? ''}
                    onChange={(e) => setEditFormState((s) => ({ ...s, title: { ...s.title, [editFormLang]: e.target.value } }))}
                  />
                  <textarea
                    className="textarea textarea-bordered textarea-sm w-full"
                    rows={3}
                    placeholder={t('admin.settings.portfolioDescription')}
                    value={editFormState.description[editFormLang] ?? ''}
                    onChange={(e) => setEditFormState((s) => ({ ...s, description: { ...s.description, [editFormLang]: e.target.value } }))}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      className="input input-bordered input-sm"
                      placeholder={t('admin.settings.portfolioCategory')}
                      value={editFormState.category[editFormLang] ?? ''}
                      onChange={(e) => setEditFormState((s) => ({ ...s, category: { ...s.category, [editFormLang]: e.target.value } }))}
                    />
                    <input
                      type="text"
                      className="input input-bordered input-sm"
                      placeholder={t('admin.settings.portfolioClient')}
                      value={editFormState.clientName[editFormLang] ?? ''}
                      onChange={(e) => setEditFormState((s) => ({ ...s, clientName: { ...s.clientName, [editFormLang]: e.target.value } }))}
                    />
                  </div>
                  <input
                    type="text"
                    className="input input-bordered input-sm w-full"
                    placeholder={t('admin.settings.portfolioTechnologies')}
                    value={editFormState.technologies[editFormLang] ?? ''}
                    onChange={(e) => setEditFormState((s) => ({ ...s, technologies: { ...s.technologies, [editFormLang]: e.target.value } }))}
                  />
                  <div>
                    <label className="label text-xs">{t('admin.settings.portfolioImageUrl')}</label>
                    <input
                      type="url"
                      className="input input-bordered input-sm w-full mb-1"
                      placeholder="https://..."
                      value={editFormState.imageUrl}
                      onChange={(e) => setEditFormState((s) => ({ ...s, imageUrl: e.target.value }))}
                    />
                    <label className="btn btn-outline btn-xs gap-1">
                      <Paperclip className="w-3 h-3" />
                      {t('admin.settings.portfolioUpload')}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp,.jpg,.jpeg,.png,.gif,.webp"
                        className="hidden"
                        onChange={(e) => setEditImageFile(e.target.files?.[0] ?? null)}
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    className="input input-bordered input-sm w-full"
                    placeholder={t('admin.settings.portfolioProjectLink')}
                    value={editFormState.projectLink}
                    onChange={(e) => setEditFormState((s) => ({ ...s, projectLink: e.target.value }))}
                  />
                  <div>
                    <label className="label text-xs">{t('admin.settings.portfolioDemoVideo')}</label>
                    <input
                      type="url"
                      className="input input-bordered input-sm w-full mb-1"
                      placeholder="https://..."
                      value={editFormState.demoVideo}
                      onChange={(e) => setEditFormState((s) => ({ ...s, demoVideo: e.target.value }))}
                    />
                    <label className="btn btn-outline btn-xs gap-1">
                      <Paperclip className="w-3 h-3" />
                      {t('admin.settings.portfolioUpload')}
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.ogg,.mov"
                        className="hidden"
                        onChange={(e) => setEditDemoVideoFile(e.target.files?.[0] ?? null)}
                      />
                    </label>
                    <p className="text-xs text-base-content/60 mt-0.5">{t('admin.settings.portfolioDemoVideoUpload')}</p>
                  </div>
                  <input
                    type="url"
                    className="input input-bordered input-sm w-full"
                    placeholder={t('admin.settings.portfolioGithubRepo')}
                    value={editFormState.githubRepo}
                    onChange={(e) => setEditFormState((s) => ({ ...s, githubRepo: e.target.value }))}
                  />
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-sm"
                      checked={editFormState.visible}
                      onChange={(e) => setEditFormState((s) => ({ ...s, visible: e.target.checked }))}
                    />
                    {t('admin.settings.visible')}
                  </label>
                  <div className="flex gap-2">
                    <button type="button" onClick={handleSaveEdit} className="btn btn-primary btn-sm">
                      {t('admin.settings.portfolioSave')}
                    </button>
                    <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost btn-sm">
                      {t('admin.settings.portfolioCancel')}
                    </button>
                  </div>
                </div>
              )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
