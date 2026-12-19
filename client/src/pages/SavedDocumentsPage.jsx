import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FolderArchive,
  FileText,
  MailCheck,
  Globe,
  Plus,
  Trash2,
  Copy,
  Download,
  Edit,
  Target,
  AlertTriangle,
  X,
  ExternalLink
} from 'lucide-react';
import { useResume } from '../context/ResumeContext';
import { apiService } from '../services/api';
import { storageService } from '../services/storageService';
import { pdfService } from '../services/pdfService';
import Button from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useToast } from '../components/common/Toast';

export const SavedDocumentsPage = () => {
  const { resumes, setActiveResume, deleteResume, deleteAllResumes, duplicateResume, createNewResume } = useResume();
  const [searchParams] = useSearchParams();
  const [coverLetters, setCoverLetters] = useState(() => storageService.getCoverLetters());
  const [jobMatches, setJobMatches] = useState(() => storageService.getJobMatches());
  const [portfolio, setPortfolio] = useState(() => storageService.getPortfolioSettings());
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteScope, setDeleteScope] = useState('current');
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Keep search input synchronized with topbar ?q=
  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  // Sync cover letters and portfolio from MongoDB on mount
  useEffect(() => {
    let mounted = true;
    apiService.getCoverLetters().then((res) => {
      if (mounted && Array.isArray(res?.coverLetters)) {
        setCoverLetters(res.coverLetters);
      }
    }).catch(() => {});

    apiService.getPortfolioSettings().then((res) => {
      if (mounted && res?.portfolioSettings) {
        setPortfolio(res.portfolioSettings);
      }
    }).catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  const hasPortfolio = Boolean(portfolio?.slug);

  const handleDeleteCoverLetter = async (id) => {
    const res = await apiService.deleteCoverLetter(id);
    if (res?.success) {
      setCoverLetters(storageService.getCoverLetters());
      addToast('Cover letter deleted', 'info');
    } else {
      addToast(res?.message || 'Failed to delete cover letter', 'danger');
    }
  };

  const handleDeleteResume = async (id) => {
    await deleteResume(id);
    addToast('Resume deleted', 'info');
  };

  const handleDeleteJobMatch = (id) => {
    storageService.deleteJobMatch(id);
    setJobMatches(storageService.getJobMatches());
    addToast('Job match analysis removed', 'info');
  };

  const handleDuplicateResume = async (id) => {
    const copy = await duplicateResume(id);
    if (copy?.title) {
      addToast(`Duplicated as "${copy.title}"`, 'success');
    } else {
      addToast('Failed to duplicate resume', 'danger');
    }
  };

  const handleNewResume = async () => {
    const created = await createNewResume({ title: `Resume ${resumes.length + 1}` });
    if (created) {
      setActiveResume(created);
      addToast('Created new resume', 'success');
      navigate(`/resumes/builder?id=${created.id || created._id}`);
    } else {
      addToast('Failed to create resume', 'danger');
    }
  };

  const q = searchQuery.toLowerCase();
  const filteredResumes = resumes.filter((r) =>
    (r.title || '').toLowerCase().includes(q) ||
    (r.targetRole || '').toLowerCase().includes(q)
  );
  const filteredCoverLetters = coverLetters.filter((cl) =>
    (cl.title || cl.jobTitle || '').toLowerCase().includes(q) ||
    (cl.companyName || '').toLowerCase().includes(q)
  );
  const filteredJobMatches = jobMatches.filter((jm) =>
    (jm.jobTitle || 'Job Match').toLowerCase().includes(q) ||
    (jm.resumeTitle || '').toLowerCase().includes(q)
  );
  const showPortfolioCard =
    hasPortfolio &&
    ((activeFilter === 'all' && (!q || 'portfolio'.includes(q) || (portfolio.slug || '').toLowerCase().includes(q))) ||
      activeFilter === 'portfolios');

  const portfolioCount = hasPortfolio ? 1 : 0;
  const totalDocsCount = resumes.length + coverLetters.length + jobMatches.length + portfolioCount;
  const deletableDocsCount = resumes.length + coverLetters.length + jobMatches.length;

  const currentCategoryCount =
    activeFilter === 'resumes' ? resumes.length :
    activeFilter === 'letters' ? coverLetters.length :
    activeFilter === 'matches' ? jobMatches.length :
    activeFilter === 'portfolios' ? portfolioCount : deletableDocsCount;

  const getFilterLabel = (filter) => {
    switch (filter) {
      case 'resumes': return 'Resumes';
      case 'letters': return 'Cover Letters';
      case 'matches': return 'Job Matches';
      case 'portfolios': return 'Portfolios';
      default: return 'All Documents';
    }
  };

  const handleConfirmDeleteAll = async () => {
    if (deleteScope === 'all' || activeFilter === 'all') {
      deleteAllResumes();
      const letters = [...coverLetters];
      for (const cl of letters) {
        const id = cl._id || cl.id;
        if (id) await apiService.deleteCoverLetter(id);
      }
      storageService.deleteAllCoverLetters();
      storageService.deleteAllJobMatches();
      setCoverLetters([]);
      setJobMatches([]);
      addToast('Saved documents deleted', 'success');
    } else if (activeFilter === 'resumes') {
      deleteAllResumes();
      addToast(`Deleted ${resumes.length} resumes`, 'success');
    } else if (activeFilter === 'letters') {
      for (const cl of coverLetters) {
        const id = cl._id || cl.id;
        if (id) await apiService.deleteCoverLetter(id);
      }
      storageService.deleteAllCoverLetters();
      setCoverLetters([]);
      addToast(`Deleted ${coverLetters.length} cover letters`, 'success');
    } else if (activeFilter === 'matches') {
      storageService.deleteAllJobMatches();
      setJobMatches([]);
      addToast(`Deleted ${jobMatches.length} job match reports`, 'success');
    }
    setShowDeleteModal(false);
  };

  const hasVisibleDocs =
    (activeFilter === 'all' && (filteredResumes.length > 0 || filteredCoverLetters.length > 0 || filteredJobMatches.length > 0 || showPortfolioCard)) ||
    (activeFilter === 'resumes' && filteredResumes.length > 0) ||
    (activeFilter === 'letters' && filteredCoverLetters.length > 0) ||
    (activeFilter === 'matches' && filteredJobMatches.length > 0) ||
    (activeFilter === 'portfolios' && showPortfolioCard);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px', paddingBottom: '20px', borderBottom: '1px solid var(--border-color)' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '6px' }}>
            My Saved Documents
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
            Access, edit, duplicate, download, and manage your resumes, cover letters, job matches, and portfolio
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="primary" icon={Plus} onClick={handleNewResume}>
            New Resume
          </Button>
          <Button to="/cover-letter" variant="secondary" icon={MailCheck}>
            New Cover Letter
          </Button>
          <Button
            variant="ghost"
            icon={Trash2}
            disabled={deletableDocsCount === 0}
            onClick={() => {
              setDeleteScope(activeFilter === 'all' || activeFilter === 'portfolios' ? 'all' : 'current');
              setShowDeleteModal(true);
            }}
            style={{ color: deletableDocsCount === 0 ? 'var(--text-muted)' : 'var(--color-danger)' }}
          >
            Delete all
          </Button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['all', 'resumes', 'letters', 'matches', 'portfolios'].map((f) => {
            const count =
              f === 'resumes' ? resumes.length :
              f === 'letters' ? coverLetters.length :
              f === 'matches' ? jobMatches.length :
              f === 'portfolios' ? portfolioCount : totalDocsCount;
            const isActive = activeFilter === f;

            return (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                style={{
                  height: '34px',
                  padding: '0 12px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '13px',
                  fontWeight: 500,
                  border: '1px solid',
                  borderColor: isActive ? 'var(--color-primary)' : 'var(--border-color)',
                  backgroundColor: isActive ? 'var(--color-primary)' : 'var(--bg-surface)',
                  color: isActive ? '#fff' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>{f === 'letters' ? 'Cover Letters' : f === 'matches' ? 'Job Matches' : f === 'all' ? 'All' : f === 'resumes' ? 'Resumes' : 'Portfolios'}</span>
                <span
                  className="mono-num"
                  style={{
                    fontSize: '11px',
                    background: isActive ? 'rgba(255, 255, 255, 0.22)' : 'var(--bg-surface-subtle)',
                    color: isActive ? '#fff' : 'var(--text-muted)',
                    padding: '1px 6px',
                    borderRadius: 'var(--radius-xs)'
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ width: '100%', maxWidth: '300px', flex: '1 1 200px' }}>
          <input
            type="search"
            className="input-field"
            style={{ height: '36px' }}
            placeholder="Search saved documents"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Empty State */}
      {!hasVisibleDocs && (
        <Card style={{ padding: '48px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <FolderArchive size={24} strokeWidth={1.5} color="var(--text-muted)" />
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '4px' }}>
              No documents in {getFilterLabel(activeFilter)}
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto' }}>
              {searchQuery ? 'No documents matched your search query' : 'Create a resume or draft a cover letter to see it listed here'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Button variant="primary" icon={Plus} onClick={handleNewResume}>
              Create new resume
            </Button>
            <Button to="/cover-letter" variant="secondary" icon={MailCheck}>
              Generate cover letter
            </Button>
          </div>
        </Card>
      )}

      {/* Documents Grid */}
      {hasVisibleDocs && (
        <div className="grid-3" style={{ gap: '20px' }}>
          {/* RESUMES */}
          {(activeFilter === 'all' || activeFilter === 'resumes') &&
            filteredResumes.map((res) => {
              const id = res.id || res._id;
              return (
                <Card key={id} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <FileText size={18} strokeWidth={1.5} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{res.title}</h3>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          Resume · {res.template || 'classic-ats'}
                        </span>
                      </div>
                    </div>
                    {res.atsScore > 0 ? (
                      <span className="badge badge-success mono-num">ATS {res.atsScore}</span>
                    ) : (
                      <span className="badge badge-neutral">Draft</span>
                    )}
                  </div>

                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <div>Target role: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{res.targetRole || 'Not set'}</span></div>
                    <div className="mono-num" style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Updated {new Date(res.updatedAt || Date.now()).toLocaleDateString()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={Edit}
                      style={{ flex: 1 }}
                      onClick={() => {
                        setActiveResume(res);
                        navigate(`/resumes/builder?id=${id}`);
                      }}
                    >
                      Open
                    </Button>
                    <Button variant="secondary" size="sm" icon={Copy} onClick={() => handleDuplicateResume(id)} title="Duplicate" aria-label="Duplicate resume" />
                    <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDeleteResume(id)} title="Delete" aria-label="Delete resume" style={{ color: 'var(--color-danger)' }} />
                  </div>
                </Card>
              );
            })}

          {/* COVER LETTERS */}
          {(activeFilter === 'all' || activeFilter === 'letters') &&
            filteredCoverLetters.map((cl) => {
              const id = cl.id || cl._id;
              return (
                <Card key={id} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <MailCheck size={18} strokeWidth={1.5} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cl.title || `${cl.jobTitle} Letter`}</h3>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          Cover letter · {cl.tone || 'Professional'}
                        </span>
                      </div>
                    </div>
                    <span className="badge badge-neutral">Saved</span>
                  </div>

                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <div>Company: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{cl.companyName || 'Not specified'}</span></div>
                    <div className="mono-num" style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Updated {new Date(cl.updatedAt || Date.now()).toLocaleDateString()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                    <Button to={`/cover-letter?id=${id}`} variant="primary" size="sm" icon={Edit} style={{ flex: 1 }}>
                      Open
                    </Button>
                    <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDeleteCoverLetter(id)} title="Delete" aria-label="Delete cover letter" style={{ color: 'var(--color-danger)' }} />
                  </div>
                </Card>
              );
            })}

          {/* JOB MATCHES */}
          {(activeFilter === 'all' || activeFilter === 'matches') &&
            filteredJobMatches.map((jm) => (
              <Card key={jm.id} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <Target size={18} strokeWidth={1.5} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)' }}>{jm.jobTitle || 'Job Match Analysis'}</h3>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Match · {jm.resumeTitle || 'Resume'}
                      </span>
                    </div>
                  </div>
                  <span className={`badge mono-num ${jm.matchScore >= 80 ? 'badge-success' : jm.matchScore >= 60 ? 'badge-primary' : 'badge-warning'}`}>
                    {jm.matchScore}%
                  </span>
                </div>

                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  <div>Resume: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{jm.resumeTitle || 'Profile'}</span></div>
                  <div className="mono-num" style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Analyzed {new Date(jm.createdAt || Date.now()).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                  <Button to="/job-match" variant="primary" size="sm" icon={Edit} style={{ flex: 1 }}>
                    Open analyzer
                  </Button>
                  {jm.analysis && (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Download}
                      onClick={() => {
                        pdfService.generateJobMatchReportPDF({
                          analysis: jm.analysis,
                          resumeTitle: jm.resumeTitle || 'Resume',
                          candidateName: jm.candidateName || 'Candidate',
                          jobTitle: jm.jobTitle || 'Target Role'
                        });
                        addToast('Job match report downloaded', 'success');
                      }}
                      title="Download PDF"
                      aria-label="Download job match PDF"
                    />
                  )}
                  <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDeleteJobMatch(jm.id)} title="Delete" aria-label="Delete job match" style={{ color: 'var(--color-danger)' }} />
                </div>
              </Card>
            ))}

          {/* PORTFOLIO */}
          {showPortfolioCard && (
            <Card style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <Globe size={18} strokeWidth={1.5} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)' }}>Developer Portfolio</h3>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Website · {portfolio.theme || 'tech-blue'}
                    </span>
                  </div>
                </div>
                <span className={`badge ${portfolio.isPublic !== false ? 'badge-success' : 'badge-neutral'}`}>
                  {portfolio.isPublic !== false ? 'Live' : 'Private'}
                </span>
              </div>

              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                <div className="mono-num">/portfolio/{portfolio.slug}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {portfolio.isPublic !== false ? 'Accessible via public URL' : 'Hidden from public view'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                <Button to="/portfolio" variant="primary" size="sm" icon={Edit} style={{ flex: 1 }}>
                  Manage
                </Button>
                <Button to={`/portfolio/${portfolio.slug}`} target="_blank" variant="secondary" size="sm" icon={ExternalLink} title="View public site" aria-label="View public site" />
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Delete All Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" style={{ maxWidth: '440px', padding: '24px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={18} strokeWidth={1.5} color="var(--color-danger)" />
                <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  Delete saved documents
                </h3>
              </div>
              <button onClick={() => setShowDeleteModal(false)} className="btn-ghost" aria-label="Close modal" style={{ border: 'none', padding: '6px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'inline-flex' }}>
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.5 }}>
              This permanently removes the selected saved items from your workspace and database. Your published portfolio is kept intact.
            </p>

            {activeFilter !== 'all' && activeFilter !== 'portfolios' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                <button
                  type="button"
                  onClick={() => setDeleteScope('current')}
                  style={{
                    padding: '12px',
                    textAlign: 'left',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid',
                    borderColor: deleteScope === 'current' ? 'var(--color-danger)' : 'var(--border-color)',
                    backgroundColor: deleteScope === 'current' ? 'var(--color-bg-danger)' : 'var(--bg-surface)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>
                    Only {getFilterLabel(activeFilter)} ({currentCategoryCount})
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteScope('all')}
                  style={{
                    padding: '12px',
                    textAlign: 'left',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid',
                    borderColor: deleteScope === 'all' ? 'var(--color-danger)' : 'var(--border-color)',
                    backgroundColor: deleteScope === 'all' ? 'var(--color-bg-danger)' : 'var(--bg-surface)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>
                    All documents ({deletableDocsCount})
                  </div>
                </button>
              </div>
            )}

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
              <Button variant="danger" onClick={handleConfirmDeleteAll}>Delete permanently</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedDocumentsPage;
