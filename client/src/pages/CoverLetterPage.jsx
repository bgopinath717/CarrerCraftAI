import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Copy,
  Download,
  Save,
  Check,
  FileText,
  PenLine
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';
import { storageService } from '../services/storageService';
import { aiService } from '../services/aiService';
import { apiService } from '../services/api';
import { pdfService } from '../services/pdfService';
import Button from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useToast } from '../components/common/Toast';

export const CoverLetterPage = () => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [searchParams] = useSearchParams();
  const requestedId = searchParams.get('id');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tone, setTone] = useState('Professional');
  const [generating, setGenerating] = useState(false);
  const [isAiGenerated, setIsAiGenerated] = useState(false);
  const [copied, setCopied] = useState(false);
  const { addToast } = useToast();

  const [activeLetter, setActiveLetter] = useState(null);
  const [editableContent, setEditableContent] = useState('');

  useEffect(() => {
    let mounted = true;
    apiService.getCoverLetters().then((res) => {
      if (!mounted) return;
      const list = Array.isArray(res?.coverLetters) ? res.coverLetters : storageService.getCoverLetters();
      const chosen = requestedId
        ? list.find((l) => l.id === requestedId || l._id === requestedId) || list[0]
        : list[0];
      if (chosen) {
        setActiveLetter(chosen);
        setEditableContent(chosen.content || '');
        if (chosen.jobTitle) setJobTitle(chosen.jobTitle);
        if (chosen.companyName) setCompanyName(chosen.companyName);
        if (chosen.jobDescription) setJobDescription(chosen.jobDescription);
        if (chosen.tone) setTone(chosen.tone);
      }
    }).catch(() => {});
    return () => {
      mounted = false;
    };
  }, [requestedId]);

  const tones = ['Professional', 'Confident', 'Friendly', 'Formal'];

  const handleGenerate = async () => {
    if (!jobTitle.trim() || !companyName.trim()) {
      addToast('Please enter a job title and company name', 'warning');
      return;
    }

    setGenerating(true);
    try {
      const generated = await aiService.generateCoverLetter({
        targetJobTitle: jobTitle,
        companyName,
        jobDescription,
        userProfile: profile,
        tone
      });
      const contentText = typeof generated === 'string' ? generated : (generated?.content || '');
      const letterObj = typeof generated === 'object' && generated !== null ? generated : {
        id: `cl-${Date.now()}`,
        title: `${jobTitle} Cover Letter (${companyName})`,
        jobTitle,
        companyName,
        jobDescription,
        tone,
        content: contentText,
        generatedAt: new Date().toISOString()
      };
      setActiveLetter(letterObj);
      setEditableContent(contentText);
      setIsAiGenerated(true);
      addToast('Cover letter drafted', 'success');
    } catch (err) {
      console.error('Cover letter generation error:', err);
      addToast('Cover letter generation failed. Please try again.', 'danger');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!editableContent) {
      addToast('No cover letter content to save', 'warning');
      return;
    }

    const toSave = {
      id: activeLetter?._id || activeLetter?.id || `cl-${Date.now()}`,
      _id: activeLetter?._id,
      title: `${jobTitle || 'Untitled'} Cover Letter${companyName ? ` (${companyName})` : ''}`,
      jobTitle,
      companyName,
      jobDescription,
      tone,
      content: editableContent
    };

    const res = await apiService.saveCoverLetter(toSave);
    if (res?.success && res?.coverLetter) {
      setActiveLetter(res.coverLetter);
      addToast('Saved to My Documents', 'success');
    } else {
      addToast(res?.message || 'Failed to save cover letter', 'danger');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editableContent);
    setCopied(true);
    addToast('Copied to clipboard', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([editableContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Cover_Letter_${(companyName || 'Draft').replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded as text file', 'success');
  };

  const handleDownloadPdf = () => {
    if (!editableContent) {
      addToast('No cover letter content to export', 'warning');
      return;
    }
    try {
      pdfService.generateCoverLetterPDF({
        candidateName: profile?.personalInfo?.fullName || user?.name || 'Applicant',
        jobTitle,
        companyName,
        content: editableContent,
        email: profile?.personalInfo?.email || user?.email || '',
        phone: profile?.personalInfo?.phone || '',
        location: profile?.personalInfo?.location || ''
      });
      addToast('Downloaded as PDF', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to generate PDF. Try downloading as .txt.', 'danger');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 500, marginBottom: '6px', color: 'var(--text-primary)' }}>
          Cover Letter Generator
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
          Draft a role-specific cover letter from your profile and target job description
        </p>
      </div>

      <div className="grid-2" style={{ gap: '24px', alignItems: 'flex-start' }}>
        {/* Left: Input Form */}
        <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
            Role details
          </h2>

          <div>
            <label className="input-label">Target job title</label>
            <input
              type="text"
              className="input-field"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Software Developer"
            />
          </div>

          <div>
            <label className="input-label">Company name</label>
            <input
              type="text"
              className="input-field"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company name"
            />
          </div>

          <div>
            <label className="input-label">Tone</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {tones.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  style={{
                    height: '32px',
                    padding: '0 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '13px',
                    fontWeight: 500,
                    border: '1px solid',
                    borderColor: tone === t ? 'var(--color-primary)' : 'var(--border-strong)',
                    backgroundColor: tone === t ? 'var(--color-primary-soft)' : 'var(--bg-surface)',
                    color: tone === t ? 'var(--color-primary)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast)'
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="input-label">Job description (optional)</label>
            <textarea
              rows={5}
              className="textarea-field"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste responsibilities or key requirements"
            />
          </div>

          <div
            style={{
              padding: '12px',
              background: 'var(--bg-main)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              fontSize: '13px',
              color: 'var(--text-secondary)'
            }}
          >
            Profile: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{profile?.personalInfo?.fullName || user?.name || 'Applicant'}</span>
            {profile?.skills?.technical?.length > 0 ? ` — ${profile.skills.technical.slice(0, 4).join(', ')}` : ''}
          </div>

          <Button
            variant="primary"
            size="lg"
            icon={PenLine}
            loading={generating}
            onClick={handleGenerate}
          >
            Generate Cover Letter
          </Button>
        </Card>

        {/* Right: Editable Output */}
        <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', minHeight: '520px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                Letter editor
              </h2>
              {isAiGenerated && (
                <span className="badge badge-neutral">Draft generated</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Button variant="secondary" size="sm" icon={copied ? Check : Copy} onClick={handleCopy}>
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="secondary" size="sm" icon={Download} onClick={handleDownloadTxt}>
                .txt
              </Button>
              <Button variant="secondary" size="sm" icon={FileText} onClick={handleDownloadPdf}>
                PDF
              </Button>
              <Button variant="primary" size="sm" icon={Save} onClick={handleSave}>
                Save
              </Button>
            </div>
          </div>

          <textarea
            rows={18}
            className="textarea-field"
            style={{
              flex: 1,
              fontFamily: 'var(--font-main)',
              lineHeight: 1.6,
              fontSize: '14px',
              padding: '16px',
              resize: 'vertical'
            }}
            value={editableContent}
            onChange={(e) => setEditableContent(e.target.value)}
            placeholder="Your drafted cover letter will appear here"
          />
        </Card>
      </div>
    </div>
  );
};

export default CoverLetterPage;
