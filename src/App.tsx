/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Fragment, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ResumeModal from './components/ResumeModal';
import { useTheme } from './hooks/useTheme';
import { useSiteContent } from './hooks/useSiteContent';

export default function App() {
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const { content, previewMode, loadError } = useSiteContent();
  const { theme, toggleTheme } = useTheme(content.settings.defaultTheme);
  const sections = {
    home: <Hero onOpenResume={() => setIsResumeOpen(true)} />,
    project: <Projects />,
    'my-skill': <Skills />,
    'about-me': <About />,
    experience: <Experience />,
    contact: <Contact />,
  };

  return (
    <MotionConfig reducedMotion={content.settings.animations ? 'user' : 'always'}>
      <div className="site-shell">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar
          onOpenResume={() => setIsResumeOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        {previewMode && (
          <div className="draft-preview-banner" role="status">
            <strong>PRIVATE DRAFT PREVIEW — not published</strong>
            <span>{loadError ?? 'Only your authenticated session can see this draft.'}</span>
            <a href="/admin">Back to admin</a>
          </div>
        )}
        <main id="main" tabIndex={-1}>
          {content.sections
            .filter((section) => section.visible)
            .map((section) => (
              <Fragment key={section.id}>{sections[section.id]}</Fragment>
            ))}
        </main>
        <Footer />
        <ResumeModal
          isOpen={isResumeOpen && content.settings.resumeEnabled}
          onClose={() => setIsResumeOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
