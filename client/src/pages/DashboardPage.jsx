import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Globe,
  MailCheck,
  ArrowRight,
  Plus,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  FileSearch
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';
import { useResume } from '../context/ResumeContext';
import Button from '../components/common/Button';
import { Card, LoadingSpinner } from '../components/common/Card';
import { ProgressBar } from '../components/common/Badge';
import { apiService } from '../services/api';
import { storageService } from '../services/storageService';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { completionPercentage, missingSections } = useProfile();
  const { resumes } = useResume();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    apiService
      .getDashboard()
      .then((res) => {
        if (isMounted && res?.success && res?.dashboard) {
          setDashboardData(res.dashboard);
        }
      })
      .catch((err) => {
        console.error('[Dashboard fetch error]:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [resumes.length]);

  const userName = user?.name || dashboardData?.user?.name || 'User';

  // Real statistics derived from database
  const totalResumes = dashboardData?.counts?.resumes ?? resumes.length;
  const completedResumes = dashboardData?.counts?.completedResumes ?? resumes.filter((r) => r.status === 'Completed').length;
  const draftResumes = dashboardData?.counts?.draftResumes ?? (totalResumes - completedResumes);
  const coverLettersCount = dashboardData?.counts?.coverLetters ?? storageService.getCoverLetters().length;
  const latestAtsScore = dashboardData?.latestAtsScore;
  const userPortfolio = dashboardData ? dashboardData.portfolio : storageService.getPortfolioSettings();

  const quickActions = [
    {
      title: 'Resume Builder',
      desc: 'Draft or revise an ATS-readable resume',
      icon: FileText,
      link: '/resumes/builder'
    },
    {
      title: 'ATS Analyzer',
      desc: 'Score keyword alignment and formatting',
      icon: FileSearch,
      link: '/ats-checker'
    },
    {
      title: 'Cover Letter',
      desc: 'Draft a letter tailored to a job posting',
      icon: MailCheck,
      link: '/cover-letter'
    },
    {
      title: 'Portfolio Builder',
      desc: 'Publish projects at your own public URL',
      icon: Globe,
      link: '/portfolio'
    }
  ];

  if (loading && !dashboardData && resumes.length === 0) {
    return (
      <div style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner size="lg" message="Loading workspace" />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Page Header — dynamic user name preserved, calm typography, no gradient/badge/exclamation */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '16px',
          paddingBottom: '24px',
          borderBottom: '1px solid var(--border-color)'
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 'clamp(28px, 3vw, 32px)',
              fontWeight: 500,
              color: 'var(--text-primary)',
              marginBottom: '6px'
            }}
          >
            Welcome, {userName}
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
            Your resumes, ATS evaluations, cover letters, and portfolio
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Button to="/ats-checker" variant="secondary" icon={FileSearch}>
            Analyze Resume
          </Button>
          <Button to="/resumes/builder" variant="primary" icon={Plus}>
            Create Resume
          </Button>
        </div>
      </div>

      {/* 4 Compact Stat Cards — numbers only, tabular mono figures, no decorative icon boxes */}
      <div className="grid-4">
        <Card style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-muted)' }}>Resumes</span>
          <div className="mono-num" style={{ fontSize: '30px', fontWeight: 500, lineHeight: 1, color: 'var(--text-primary)' }}>
            {totalResumes}
          </div>
          <span className="tabular" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {completedResumes} completed, {draftResumes} draft
          </span>
        </Card>

        <Card style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-muted)' }}>Latest ATS score</span>
          {latestAtsScore !== null && latestAtsScore !== undefined && latestAtsScore > 0 ? (
            <>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                <span
                  className="mono-num"
                  style={{
                    fontSize: '30px',
                    fontWeight: 500,
                    lineHeight: 1,
                    color: latestAtsScore >= 80 ? 'var(--color-success)' : latestAtsScore >= 60 ? 'var(--color-warning)' : 'var(--color-danger)'
                  }}
                >
                  {latestAtsScore}
                </span>
                <span className="mono-num" style={{ fontSize: '13px', color: 'var(--text-muted)' }}>/ 100</span>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {latestAtsScore >= 80 ? 'ATS ready' : latestAtsScore >= 60 ? 'Moderate match' : 'Needs revision'}
              </span>
            </>
          ) : (
            <>
              <div className="mono-num" style={{ fontSize: '30px', fontWeight: 500, lineHeight: 1, color: 'var(--text-muted)' }}>
                —
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>No scan yet</span>
            </>
          )}
        </Card>

        <Card style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-muted)' }}>Cover letters</span>
          <div className="mono-num" style={{ fontSize: '30px', fontWeight: 500, lineHeight: 1, color: 'var(--text-primary)' }}>
            {coverLettersCount}
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Saved to your account
          </span>
        </Card>

        <Card style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-muted)' }}>Portfolio</span>
          <div style={{ fontSize: '20px', fontWeight: 500, lineHeight: 1.4, color: userPortfolio?.slug ? 'var(--color-success)' : 'var(--text-primary)' }}>
            {userPortfolio?.slug ? 'Published' : 'Unpublished'}
          </div>
          {userPortfolio?.slug ? (
            <Link
              to={`/portfolio/${userPortfolio.slug}`}
              target="_blank"
              style={{ fontSize: '12px', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <span>Open public site</span>
              <ExternalLink size={12} strokeWidth={1.5} />
            </Link>
          ) : (
            <Link to="/portfolio" style={{ fontSize: '12px', color: 'var(--color-primary)' }}>
              Build my portfolio
            </Link>
          )}
        </Card>
      </div>

      {/* Main Content — Asymmetric 2:1 Split (Resumes List + Profile Strength) */}
      <div className="dashboard-split-grid" style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '24px', alignItems: 'start' }}>
        {/* Left: Saved Resumes */}
        <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
              My saved resumes
            </h2>
            {resumes.length > 0 && (
              <Link to="/documents" style={{ fontSize: '13px', color: 'var(--color-primary)', fontWeight: 500 }}>
                View all
              </Link>
            )}
          </div>

          {resumes.length === 0 ? (
            <div
              style={{
                padding: '40px 24px',
                textAlign: 'center',
                backgroundColor: 'var(--bg-main)',
                border: '1px dashed var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <FileText size={20} strokeWidth={1.5} color="var(--text-muted)" />
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 500, marginBottom: '4px', color: 'var(--text-primary)' }}>
                  You haven't created any resumes yet
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                  Start with an ATS-readable template and export to PDF anytime
                </p>
              </div>
              <Button to="/resumes/builder" variant="primary" size="sm" icon={Plus} style={{ marginTop: '4px' }}>
                Create My First Resume
              </Button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {resumes.slice(0, 5).map((res, idx) => (
                <div
                  key={res.id || res._id}
                  style={{
                    padding: '12px 0',
                    borderTop: idx === 0 ? 'none' : '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <FileText size={16} strokeWidth={1.5} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>
                        {res.title}
                      </div>
                      <div className="mono-num" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Updated {new Date(res.updatedAt || Date.now()).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {res.atsScore > 0 && (
                      <span className="badge badge-success mono-num">
                        {res.atsScore} / 100
                      </span>
                    )}
                    <Button to="/resumes/builder" variant="secondary" size="sm">
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Right: Profile Strength */}
        <Card style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
              Profile completeness
            </h2>
            <span className="mono-num" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
              {completionPercentage}%
            </span>
          </div>

          <ProgressBar
            value={completionPercentage}
            variant={completionPercentage >= 80 ? 'success' : 'primary'}
          />

          {missingSections.length === 0 ? (
            <div
              style={{
                padding: '12px',
                background: 'var(--color-bg-success)',
                border: '1px solid rgba(21, 128, 61, 0.18)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px'
              }}
            >
              <CheckCircle2 size={16} strokeWidth={1.5} color="var(--color-success)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontWeight: 500, fontSize: '13px', color: 'var(--color-success)' }}>Profile complete</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Skills, education, projects, and experience are filled in
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                Add the remaining sections to improve ATS accuracy:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
                {missingSections.slice(0, 4).map((sec, idx) => (
                  <div
                    key={idx}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-primary)' }}
                  >
                    <AlertCircle size={14} strokeWidth={1.5} color="var(--color-warning)" style={{ flexShrink: 0 }} />
                    <span>{sec}</span>
                  </div>
                ))}
              </div>
              <Button to="/profile" variant="secondary" size="sm" style={{ width: '100%', marginTop: '8px' }}>
                Update profile
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Tools Section (quiet hairline row, monochrome icons) */}
      <div>
        <h2 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '12px' }}>
          Workspace tools
        </h2>
        <div className="grid-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                to={action.link}
                key={action.title}
                className="card card-interactive"
                style={{
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  textDecoration: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                  <Icon size={18} strokeWidth={1.5} />
                  <ArrowRight size={14} strokeWidth={1.5} color="var(--text-muted)" />
                </div>
                <div style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)', marginTop: '4px' }}>
                  {action.title}
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.45 }}>
                  {action.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Empty States Directory for Secondary Sections */}
      {(latestAtsScore === null || latestAtsScore === undefined || latestAtsScore === 0) || coverLettersCount === 0 || !userPortfolio?.slug ? (
        <div className="grid-3">
          {(latestAtsScore === null || latestAtsScore === undefined || latestAtsScore === 0) && (
            <Card style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>ATS Analyzer</span>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                No resume analysis available yet
              </p>
              <Link to="/ats-checker" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                <span>Analyze My Resume</span>
                <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            </Card>
          )}
          {coverLettersCount === 0 && (
            <Card style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>Cover Letter Generator</span>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                You haven't generated any cover letters yet
              </p>
              <Link to="/cover-letter" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                <span>Generate Cover Letter</span>
                <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            </Card>
          )}
          {!userPortfolio?.slug && (
            <Card style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>Portfolio Builder</span>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                Your professional portfolio is waiting to be created
              </p>
              <Link to="/portfolio" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                <span>Build My Portfolio</span>
                <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            </Card>
          )}
        </div>
      ) : null}

      <style>{`
        @media (max-width: 960px) {
          .dashboard-split-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardPage;
