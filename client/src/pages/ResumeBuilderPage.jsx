import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import ResumeEditor from '../components/resume/ResumeEditor';
import ResumePreview from '../components/resume/ResumePreview';
import { useToast } from '../components/common/Toast';
import { Eye, Edit3 } from 'lucide-react';
import { LoadingSpinner } from '../components/common/Card';

export const ResumeBuilderPage = () => {
  const { resumes, activeResume: contextActiveResume, setActiveResume: setContextActiveResume, saveResume, createNewResume, loading } = useResume();
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();
  const requestedId = searchParams.get('id');

  const [activeResume, setActiveResume] = useState(null);
  const [saving, setSaving] = useState(false);
  const initializedRef = useRef(false);

  const [mobileView, setMobileView] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth <= 1024 ? 'edit' : 'both';
  });

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setMobileView('both');
      } else {
        setMobileView((prev) => (prev === 'both' ? 'edit' : prev));
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (loading) return;

    if (requestedId) {
      const match = resumes.find((r) => r.id === requestedId || r._id === requestedId);
      if (match) {
        setActiveResume(match);
        setContextActiveResume(match);
        initializedRef.current = true;
        return;
      }
    }

    if (activeResume && activeResume.personalInfo) return;

    if (contextActiveResume && contextActiveResume.personalInfo) {
      setActiveResume(contextActiveResume);
      initializedRef.current = true;
      return;
    }

    if (resumes.length > 0) {
      setActiveResume(resumes[0]);
      setContextActiveResume(resumes[0]);
      initializedRef.current = true;
      return;
    }

    if (!initializedRef.current) {
      initializedRef.current = true;
      Promise.resolve(createNewResume())
        .then((created) => {
          if (created && created.personalInfo) {
            setActiveResume(created);
            setContextActiveResume(created);
          }
        })
        .catch((err) => {
          console.error('[ResumeBuilder Init Error]:', err);
          addToast('Unable to initialize resume draft', 'danger');
        });
    }
  }, [loading, resumes, requestedId, contextActiveResume, activeResume, createNewResume, setContextActiveResume, addToast]);

  const handleResumeChange = (updated) => {
    setActiveResume(updated);
  };

  const handleSave = async (overrideResume = null) => {
    const target = overrideResume && overrideResume.personalInfo ? overrideResume : activeResume;
    if (!target || saving) return;
    setSaving(true);
    try {
      const saved = await saveResume(target);
      if (saved && saved.personalInfo) {
        setActiveResume(saved);
        setContextActiveResume(saved);
        addToast('Resume saved', 'success');
      } else {
        addToast('Resume saved locally, backend sync failed', 'warning');
      }
    } catch {
      addToast('Failed to save resume', 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleTemplateChange = async (templateId) => {
    if (!activeResume) return;
    const updated = { ...activeResume, template: templateId };
    setActiveResume(updated);
    const saved = await saveResume(updated);
    if (saved && saved.personalInfo) {
      setActiveResume(saved);
      setContextActiveResume(saved);
    }
    addToast(`Switched template to ${templateId}`, 'info');
  };

  if (!activeResume || !activeResume.personalInfo) {
    return (
      <div style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner size="lg" message="Loading Resume Builder" />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 108px)', gap: '16px' }}>
      {/* Mobile Switcher */}
      <div className="lg:hidden" style={{ display: 'flex', background: 'var(--bg-surface)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
        <button
          onClick={() => setMobileView('edit')}
          style={{
            flex: 1,
            padding: '8px',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            fontWeight: 500,
            fontSize: '14px',
            background: mobileView === 'edit' ? 'var(--color-primary)' : 'transparent',
            color: mobileView === 'edit' ? '#fff' : 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <Edit3 size={16} strokeWidth={1.5} /> Edit form
        </button>
        <button
          onClick={() => setMobileView('preview')}
          style={{
            flex: 1,
            padding: '8px',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            fontWeight: 500,
            fontSize: '14px',
            background: mobileView === 'preview' ? 'var(--color-primary)' : 'transparent',
            color: mobileView === 'preview' ? '#fff' : 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <Eye size={16} strokeWidth={1.5} /> Live preview
        </button>
      </div>

      {/* Dual Pane Workstation */}
      <div className="resume-builder-grid" style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', minHeight: 0 }}>
        <div className={`builder-pane-edit ${mobileView === 'preview' ? 'hidden-mobile' : ''}`} style={{ height: '100%', overflowY: 'hidden' }}>
          <ResumeEditor
            resume={activeResume}
            onChange={handleResumeChange}
            onSave={handleSave}
          />
        </div>

        <div className={`builder-pane-preview ${mobileView === 'edit' ? 'hidden-mobile' : ''}`} style={{ height: '100%', overflowY: 'hidden' }}>
          <ResumePreview
            resume={activeResume}
            onTemplateChange={handleTemplateChange}
          />
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .resume-builder-grid {
            grid-template-columns: 1fr !important;
          }
          .hidden-mobile {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ResumeBuilderPage;
