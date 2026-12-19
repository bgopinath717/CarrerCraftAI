import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  FileSearch,
  Globe,
  MailCheck,
  Compass,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Target,
  Check,
  Plus,
  AlertCircle
} from 'lucide-react';
import Button from '../components/common/Button';
import { ATSScoreGauge } from '../components/ats/ATSScoreGauge';
import { atsEngine } from '../services/atsEngine';
import { useAuth } from '../context/AuthContext';

// Static illustrative generic preview resume (independent of user accounts)
const genericPreviewResume = {
  title: 'Software Developer Resume',
  targetRole: 'Software Developer',
  personalInfo: {
    fullName: 'A. B. C.',
    title: 'Software Developer',
    email: 'abc@example.com',
    location: 'City, Country',
    linkedin: 'linkedin.com/in/example-dev',
    github: 'github.com/example-dev'
  },
  summary:
    'Dedicated Software Developer proficient in React.js, Node.js, Express.js, and MongoDB. Experienced in architecting performant frontends, building secure RESTful APIs, and shipping production web applications.',
  skills: {
    technical: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'REST APIs', 'Git']
  },
  experience: [
    {
      company: 'Tech Solutions Inc.',
      position: 'Software Developer Intern',
      startDate: '2024',
      endDate: 'Present',
      current: true,
      description: 'Generic illustrative experience building responsive full-stack applications.',
      bullets: [
        'Architected modular React components, improving load times and cross-device responsiveness.',
        'Engineered RESTful APIs with Express and Node.js with token-based authentication.'
      ]
    }
  ],
  education: [
    {
      degree: 'B.S. in Computer Science',
      institution: 'State University',
      startYear: '2020',
      endYear: '2024'
    }
  ],
  projects: [
    {
      name: 'Full Stack Web Application',
      description: 'Cloud-hosted platform built with MongoDB, Express, React, and Node.js.'
    }
  ]
};

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  const atsAnalysis = useMemo(() => {
    return atsEngine.analyzeResume(genericPreviewResume);
  }, []);

  const atsScore = atsAnalysis?.score || 88;

  const detectedKeywords = useMemo(() => {
    const raw = atsAnalysis?.foundKeywords || [];
    const unique = [];
    for (const kw of raw) {
      if (
        !unique.some(
          (u) =>
            u.toLowerCase() === kw.toLowerCase() ||
            (u.toLowerCase().includes(kw.toLowerCase()) && u.length > kw.length)
        )
      ) {
        unique.push(kw);
      }
    }
    return unique.length > 0
      ? unique.slice(0, 6)
      : ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'REST APIs'];
  }, [atsAnalysis]);

  const missingKeywords = atsAnalysis?.missingTopKeywords?.slice(0, 3) || ['TypeScript', 'Docker', 'CI/CD'];

  const coreFeatures = [
    {
      title: 'ATS-Friendly Resume Builder',
      desc: 'Draft clean, single-column resumes structured for Applicant Tracking Systems with live editing and PDF export.',
      icon: FileText,
      link: '/resumes/builder',
      action: 'Open builder'
    },
    {
      title: 'ATS Resume Analyzer',
      desc: 'Score your uploaded PDF or DOCX against target roles to catch missing keywords and parsing issues before applying.',
      icon: FileSearch,
      link: '/ats-checker',
      action: 'Run audit'
    },
    {
      title: 'Cover Letter Generator',
      desc: 'Draft role-specific cover letters from a job description, adjust tone, edit inline, and export to PDF.',
      icon: MailCheck,
      link: '/cover-letter',
      action: 'Draft letter'
    },
    {
      title: 'Portfolio Builder',
      desc: 'Turn your resume data, projects, and skills into a responsive developer portfolio with a shareable URL.',
      icon: Globe,
      link: '/portfolio',
      action: 'Build portfolio'
    }
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Build your resume',
      desc: 'Create a structured resume in the editor or upload an existing PDF or DOCX file.'
    },
    {
      step: '02',
      title: 'Check and revise',
      desc: 'Inspect your 100-point ATS score, missing keywords, and formatting findings.'
    },
    {
      step: '03',
      title: 'Apply with confidence',
      desc: 'Generate a matching cover letter, publish your portfolio, and track role readiness.'
    }
  ];

  const careerTools = [
    {
      title: 'Career guidance',
      desc: 'See matching software roles, demand levels, and typical skill expectations based on your profile.',
      icon: Compass,
      link: '/career-recommendation'
    },
    {
      title: 'Job description match',
      desc: 'Compare your resume line by line against a real job posting to pinpoint gaps.',
      icon: Target,
      link: '/job-match'
    },
    {
      title: 'Skill gap analysis',
      desc: 'Break missing competencies into a focused learning roadmap ranked by role relevance.',
      icon: TrendingUp,
      link: '/skill-gap'
    },
    {
      title: 'Public portfolio',
      desc: 'Publish completed projects, experience, and links under your own portfolio URL or export a ZIP.',
      icon: Globe,
      link: '/portfolio'
    },
    {
      title: 'Section feedback',
      desc: 'Review concrete suggestions on bullet clarity, quantified impact, and recruiter readability.',
      icon: CheckCircle2,
      link: '/ats-checker'
    }
  ];

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-primary)', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* HERO SECTION */}
      <section
        style={{
          paddingTop: '64px',
          paddingBottom: '64px',
          borderBottom: '1px solid var(--border-color)'
        }}
      >
        <div className="container-custom">
          <div className="animate-fade-in hero-header-row" style={{ marginBottom: '40px' }}>
            <div style={{ maxWidth: '640px' }}>
              <h1
                style={{
                  fontSize: 'clamp(36px, 4.5vw, 52px)',
                  fontWeight: 500,
                  lineHeight: 1.08,
                  color: 'var(--color-dark-blue)',
                  letterSpacing: '-0.03em',
                  marginBottom: '16px'
                }}
              >
                Write a resume recruiters and ATS parsers can read
              </h1>
              <p
                style={{
                  fontSize: '18px',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.55,
                  maxWidth: '540px',
                  margin: 0
                }}
              >
                Build structured resumes, audit keyword fit, draft tailored cover letters, and publish your developer portfolio in one workspace
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '12px',
                flexShrink: 0
              }}
            >
              <Button
                to={isAuthenticated ? '/resumes/builder' : '/register'}
                variant="primary"
                size="lg"
                icon={FileText}
              >
                Create My Resume
              </Button>
              <Button
                to="/ats-checker"
                variant="secondary"
                size="lg"
                icon={FileSearch}
              >
                Analyze My Resume
              </Button>
            </div>
          </div>

          {/* RESUME ANALYTICS & VERIFICATION PREVIEW (Product Visual Moment) */}
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-strong)',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden'
            }}
          >
            {/* Window Bar */}
            <div
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderBottom: '1px solid var(--border-color)',
                padding: '12px 20px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '6px' }} aria-hidden="true">
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'rgba(17, 24, 39, 0.14)' }} />
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'rgba(17, 24, 39, 0.14)' }} />
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'rgba(17, 24, 39, 0.14)' }} />
                </div>
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                  Sample ATS audit preview
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    backgroundColor: 'var(--color-bg-success)',
                    color: 'var(--color-success)',
                    border: '1px solid rgba(21, 128, 61, 0.18)',
                    padding: '4px 8px',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 500
                  }}
                >
                  <Check size={12} strokeWidth={1.5} />
                  <span>Parseable</span>
                </span>
                <span style={{ color: 'var(--text-muted)' }}>
                  Target role: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Software Developer</span>
                </span>
              </div>
            </div>

            {/* Split Content: Generic Resume Sheet (Left) + Live Diagnostics (Right) */}
            <div
              className="hero-preview-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: '1.15fr 0.85fr',
                gap: '0',
                backgroundColor: 'var(--bg-main)'
              }}
            >
              {/* Left Pane: Illustrative Resume Sheet */}
              <div style={{ padding: '24px' }}>
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '28px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '20px',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  {/* Candidate Header */}
                  <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                      <div>
                        <h3 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--color-dark-blue)', margin: 0, letterSpacing: '-0.01em' }}>
                          A. B. C.
                        </h3>
                        <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-primary)', margin: '4px 0 0 0' }}>
                          Software Developer
                        </p>
                      </div>
                      <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                        City, Country
                      </span>
                    </div>
                    <div
                      className="mono-num"
                      style={{
                        fontSize: '12px',
                        color: 'var(--text-secondary)',
                        marginTop: '8px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '12px'
                      }}
                    >
                      <span>abc@example.com</span>
                      <span style={{ color: 'var(--text-muted)' }}>/</span>
                      <span>linkedin.com/in/example-dev</span>
                    </div>
                  </div>

                  {/* Summary */}
                  <div>
                    <h4 style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '6px' }}>
                      Professional summary
                    </h4>
                    <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.55, margin: 0 }}>
                      Dedicated Software Developer proficient in React.js, Node.js, Express.js, and MongoDB. Experienced in architecting performant frontends, building secure RESTful APIs, and shipping production web applications.
                    </p>
                  </div>

                  {/* Technical Skills */}
                  <div>
                    <h4 style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '8px' }}>
                      Technical skills
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'REST APIs', 'Git'].map((skill) => (
                        <span
                          key={skill}
                          style={{
                            fontSize: '12px',
                            fontWeight: 500,
                            backgroundColor: 'var(--bg-main)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-color)',
                            padding: '4px 8px',
                            borderRadius: 'var(--radius-sm)'
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Experience */}
                  <div>
                    <h4 style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '8px' }}>
                      Experience
                    </h4>
                    <div style={{ fontSize: '13px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>Software Developer Intern</span>
                        <span className="mono-num" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>2024 – Present</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: 500, marginBottom: '6px' }}>
                        Tech Solutions Inc.
                      </div>
                      <ul style={{ margin: 0, paddingLeft: '16px', color: 'var(--text-secondary)', lineHeight: 1.5, fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <li>Built modular React components to improve load speed and cross-device responsiveness</li>
                        <li>Implemented JWT-authenticated Express endpoints and MongoDB aggregation queries</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Pane: ATS Diagnostics */}
              <div
                className="hero-preview-diagnostics"
                style={{
                  padding: '24px',
                  borderLeft: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                  justifyContent: 'space-between'
                }}
              >
                {/* Score Block */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    backgroundColor: 'var(--bg-surface)',
                    padding: '16px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <ATSScoreGauge score={atsScore} size={84} strokeWidth={7} showLabel={false} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '4px' }}>
                      ATS score
                    </div>
                    <div className="mono-num" style={{ fontSize: '20px', fontWeight: 500, color: 'var(--color-success)', lineHeight: 1.2 }}>
                      {atsScore} / 100
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>
                      Standard section order and strong keyword alignment
                    </p>
                  </div>
                </div>

                {/* Keyword Status */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                      Keyword match
                    </span>
                    <span className="mono-num" style={{ fontSize: '12px', color: 'var(--color-success)' }}>
                      {detectedKeywords.length} detected
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {detectedKeywords.map((kw) => (
                      <span
                        key={kw}
                        style={{
                          fontSize: '12px',
                          fontWeight: 500,
                          backgroundColor: 'var(--color-bg-success)',
                          color: 'var(--color-success)',
                          border: '1px solid rgba(21, 128, 61, 0.18)',
                          padding: '4px 8px',
                          borderRadius: 'var(--radius-sm)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Check size={12} strokeWidth={1.5} />
                        <span>{kw}</span>
                      </span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', paddingTop: '4px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Add to improve:</span>
                    {missingKeywords.map((mkw) => (
                      <span
                        key={mkw}
                        style={{
                          fontSize: '12px',
                          fontWeight: 500,
                          backgroundColor: 'var(--color-bg-warning)',
                          color: 'var(--color-warning)',
                          border: '1px solid rgba(180, 83, 9, 0.18)',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-sm)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Plus size={12} strokeWidth={1.5} />
                        <span>{mkw}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Review Notes */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '10px' }}>
                    Audit findings
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <CheckCircle2 size={16} strokeWidth={1.5} color="var(--color-success)" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>Clear heading structure and parser-safe typography</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <CheckCircle2 size={16} strokeWidth={1.5} color="var(--color-success)" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>Action verbs lead each experience bullet</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <AlertCircle size={16} strokeWidth={1.5} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>Add quantified outcomes to project descriptions</span>
                    </div>
                  </div>
                </div>

                <Button to="/ats-checker" variant="primary" size="md" icon={ArrowRight} style={{ width: '100%' }}>
                  Open ATS Checker
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE FEATURES SECTION */}
      <section id="features" style={{ padding: '80px 0', backgroundColor: 'var(--bg-surface)' }}>
        <div className="container-custom">
          <div style={{ maxWidth: '560px', marginBottom: '48px' }}>
            <h2 style={{ fontSize: 'clamp(28px, 3vw, 34px)', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '12px' }}>
              Core platform tools
            </h2>
            <p style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
              Every document stays saved to your account, isolated per user, and ready to revise or export
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '24px'
            }}
            className="features-grid"
          >
            {coreFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '24px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-surface)',
                    boxShadow: 'none'
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--color-dark-blue)', marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
                      <Icon size={20} strokeWidth={1.5} />
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>
                      {feat.title}
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                      {feat.desc}
                    </p>
                  </div>

                  <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                    <Link
                      to={feat.link}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '14px',
                        fontWeight: 500,
                        color: 'var(--color-primary)',
                        transition: 'color var(--transition-fast)'
                      }}
                    >
                      <span>{feat.action}</span>
                      <ArrowRight size={14} strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section
        id="how-it-works"
        style={{
          padding: '80px 0',
          backgroundColor: 'var(--bg-main)',
          borderTop: '1px solid var(--border-color)',
          borderBottom: '1px solid var(--border-color)'
        }}
      >
        <div className="container-custom">
          <div style={{ maxWidth: '520px', marginBottom: '48px' }}>
            <h2 style={{ fontSize: 'clamp(28px, 3vw, 34px)', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '12px' }}>
              How it works
            </h2>
            <p style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
              Three direct steps from an empty draft to an application-ready packet
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '32px'
            }}
            className="steps-grid"
          >
            {workflowSteps.map((item) => (
              <div
                key={item.step}
                style={{
                  paddingTop: '20px',
                  borderTop: '1px solid var(--border-strong)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <span
                  className="mono-num"
                  style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: 'var(--color-primary)'
                  }}
                >
                  {item.step}
                </span>
                <h3 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAREER TOOLS SECTION */}
      <section id="career-tools" style={{ padding: '80px 0', backgroundColor: 'var(--bg-surface)' }}>
        <div className="container-custom">
          <div style={{ maxWidth: '560px', marginBottom: '48px' }}>
            <h2 style={{ fontSize: 'clamp(28px, 3vw, 34px)', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '12px' }}>
              Everything else for the job search
            </h2>
            <p style={{ fontSize: '16px', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
              Diagnose skill gaps, compare against postings, and share your work publicly
            </p>
          </div>

          <div className="tools-top-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px', marginBottom: '20px' }}>
            {careerTools.slice(0, 3).map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  to={tool.link}
                  key={tool.title}
                  className="card card-interactive"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '16px',
                    padding: '24px',
                    textDecoration: 'none',
                    boxShadow: 'none'
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--text-secondary)', marginBottom: '16px', display: 'flex' }}>
                      <Icon size={18} strokeWidth={1.5} />
                    </div>
                    <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>
                      {tool.title}
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                      {tool.desc}
                    </p>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)', fontSize: '13px', fontWeight: 500 }}>
                    <span>Open</span>
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="tools-bottom-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '20px' }}>
            {careerTools.slice(3).map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  to={tool.link}
                  key={tool.title}
                  className="card card-interactive"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '16px',
                    padding: '24px',
                    textDecoration: 'none',
                    boxShadow: 'none'
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--text-secondary)', marginBottom: '16px', display: 'flex' }}>
                      <Icon size={18} strokeWidth={1.5} />
                    </div>
                    <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>
                      {tool.title}
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                      {tool.desc}
                    </p>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)', fontSize: '13px', fontWeight: 500 }}>
                    <span>Open</span>
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <style>{`
        .hero-header-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 32px;
          flex-wrap: wrap;
        }
        @media (max-width: 960px) {
          .hero-preview-grid {
            grid-template-columns: 1fr !important;
          }
          .hero-preview-diagnostics {
            border-left: none !important;
            border-top: 1px solid var(--border-color);
          }
        }
        @media (max-width: 768px) {
          .features-grid,
          .steps-grid,
          .tools-top-grid,
          .tools-bottom-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
