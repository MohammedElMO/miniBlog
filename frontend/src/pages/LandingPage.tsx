import { Link } from 'react-router-dom'
import { PenLine, ArrowRight, BookOpen, Tag, MessageCircle } from 'lucide-react'

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#fff', display: 'flex', flexDirection: 'column', fontFamily: '"Inter", sans-serif' }}>

      {/* ── Nav ── */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 32px', borderBottom: '1px solid #f1f5f9',
        position: 'sticky', top: 0, background: '#fff', zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8, background: '#6366f1',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <PenLine size={15} color="#fff" />
          </div>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', letterSpacing: '-0.3px' }}>MiniBlog</span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <Link to="/posts" style={{ fontSize: 13.5, fontWeight: 500, color: '#64748b', textDecoration: 'none' }}>
            Browse posts
          </Link>
          <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <div style={{
        flex: 1,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '72px 24px 80px',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          background: '#eef2ff', color: '#6366f1',
          padding: '5px 14px', borderRadius: 20,
          fontSize: 12.5, fontWeight: 600, marginBottom: 32,
          letterSpacing: '0.2px',
        }}>
          <BookOpen size={13} />
          A place for real writing
        </div>

        <h1 style={{
          fontSize: 'clamp(38px, 7vw, 72px)',
          fontWeight: 820,
          lineHeight: 1.12,
          letterSpacing: '-2px',
          color: '#0f172a',
          maxWidth: 720,
          marginBottom: 22,
        }}>
          Your ideas deserve{' '}
          <span style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            a home.
          </span>
        </h1>

        <p style={{
          fontSize: 17, color: '#475569', lineHeight: 1.7,
          maxWidth: 480, marginBottom: 40,
          fontWeight: 400,
        }}>
          MiniBlog is a no-nonsense place to write, share articles and videos,
          and connect with people who care about the same things you do.
        </p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link
            to="/register"
            className="btn btn-primary"
            style={{ fontSize: 14, padding: '10px 22px', display: 'inline-flex', alignItems: 'center', gap: 7 }}
          >
            Start Blogging <ArrowRight size={16} />
          </Link>
          <Link
            to="/login"
            className="btn btn-outline"
            style={{ fontSize: 14, padding: '10px 22px' }}
          >
            Login
          </Link>
        </div>

        <Link
          to="/posts"
          style={{
            marginTop: 28, fontSize: 13, color: '#94a3b8',
            display: 'inline-flex', alignItems: 'center', gap: 5,
            textDecoration: 'none', transition: 'color 150ms',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = '#6366f1')}
          onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}
        >
          Or just browse posts first <ArrowRight size={13} />
        </Link>
      </div>

      {/* ── Feature strip ── */}
      <div style={{
        borderTop: '1px solid #f1f5f9',
        display: 'flex', justifyContent: 'center',
        padding: '36px 24px', gap: 'clamp(32px, 6vw, 80px)',
        flexWrap: 'wrap',
      }}>
        {[
          { icon: <PenLine size={22} />, title: 'Articles & Videos', desc: 'Write posts or embed videos from anywhere.' },
          { icon: <Tag size={22} />, title: 'Tags & Discovery', desc: 'Organize by topic. Readers find what they like.' },
          { icon: <MessageCircle size={22} />, title: 'Comments & Reactions', desc: 'Real feedback from real people.' },
        ].map(f => (
          <div key={f.title} style={{ textAlign: 'center', maxWidth: 200 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12, background: '#eef2ff',
              color: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 12px',
            }}>{f.icon}</div>
            <p style={{ fontSize: 13.5, fontWeight: 650, color: '#0f172a', marginBottom: 4 }}>{f.title}</p>
            <p style={{ fontSize: 12.5, color: '#94a3b8', lineHeight: 1.5 }}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* ── Footer ── */}
      <div style={{
        borderTop: '1px solid #f1f5f9',
        padding: '16px 32px',
        display: 'flex', justifyContent: 'center',
        fontSize: 12.5, color: '#cbd5e1',
      }}>
        MiniBlog — just write something.
      </div>
    </div>
  )
}
