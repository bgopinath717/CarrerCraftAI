import React from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  const linkStyle = {
    color: 'var(--text-secondary)',
    transition: 'color var(--transition-fast)'
  };

  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid var(--border-color)',
        paddingTop: '64px',
        paddingBottom: '32px',
        marginTop: 'auto'
      }}
    >
      <div className="container-custom">
        <div
          className="footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.5fr 1fr 1fr 1fr',
            gap: '32px',
            marginBottom: '48px'
          }}
        >
          {/* Brand Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '320px' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
              <img
                src="/logo.png"
                alt="CareerCraft AI"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: 'var(--radius-sm)',
                  objectFit: 'contain'
                }}
              />
              <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-dark-blue)', lineHeight: 1 }}>
                CareerCraft AI
              </span>
            </Link>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
              ATS-readable resumes, cover letters, job matching, and developer portfolios in one workspace.
            </p>
            <a
              href="mailto:support@careercraft.dev"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                color: 'var(--text-muted)',
                transition: 'color var(--transition-fast)',
                marginTop: '4px'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              <Mail size={16} strokeWidth={1.5} />
              <span>support@careercraft.dev</span>
            </a>
          </div>

          {/* Product */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '16px' }}>
              Product
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
              <li><Link to="/resumes/builder" style={linkStyle}>Resume Builder</Link></li>
              <li><Link to="/ats-checker" style={linkStyle}>ATS Checker</Link></li>
              <li><Link to="/cover-letter" style={linkStyle}>Cover Letters</Link></li>
              <li><Link to="/portfolio" style={linkStyle}>Portfolio Builder</Link></li>
              <li><Link to="/job-match" style={linkStyle}>Job Match</Link></li>
            </ul>
          </div>

          {/* Career tools */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '16px' }}>
              Career tools
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
              <li><Link to="/career-recommendation" style={linkStyle}>Career Guidance</Link></li>
              <li><Link to="/skill-gap" style={linkStyle}>Skill Gap Analysis</Link></li>
              <li><Link to="/documents" style={linkStyle}>Saved Documents</Link></li>
              <li><Link to="/settings" style={linkStyle}>Account Settings</Link></li>
            </ul>
          </div>

          {/* Overview */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '16px' }}>
              Overview
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
              <li><a href="/#features" style={linkStyle}>Features</a></li>
              <li><a href="/#how-it-works" style={linkStyle}>How it works</a></li>
              <li><a href="/#career-tools" style={linkStyle}>All tools</a></li>
              <li><Link to="/login" style={linkStyle}>Log in</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            borderTop: '1px solid var(--border-color)',
            paddingTop: '24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            fontSize: '13px',
            color: 'var(--text-muted)'
          }}
        >
          <span className="tabular">© {currentYear} CareerCraft AI</span>
          <div style={{ display: 'flex', gap: '24px' }}>
            <Link to="/settings" style={{ color: 'var(--text-muted)' }}>Privacy</Link>
            <Link to="/settings" style={{ color: 'var(--text-muted)' }}>Terms</Link>
          </div>
        </div>
      </div>
      <style>{`
        footer a:hover { color: var(--text-primary) !important; }
        @media (max-width: 900px) {
          .footer-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 560px) {
          .footer-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
