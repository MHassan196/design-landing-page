import { useEffect } from 'react';
import { startMotion } from './motion';
import { Preloader } from './sections/preloader';
import { Nav } from './sections/nav';
import { Hero } from './sections/hero';
import { Expand } from './sections/expand';
import { Stats } from './sections/stats';
import { Services } from './sections/services';
import { Studio } from './sections/studio';
import { Brilliance } from './sections/brilliance';
import { Process } from './sections/process';
import { Gallery } from './sections/gallery';
import { Testimonials } from './sections/testimonials';
import { Contact } from './sections/contact';
import { Footer } from './sections/footer';

const fine = window.matchMedia('(hover: hover)').matches;

export default function App() {
  useEffect(() => startMotion(), []);

  return (
    <>
      <div className="grain" />
      <div className="progress" />
      {fine && <><div className="cur-dot" /><div className="cur-ring" /></>}
      <Preloader />
      <Nav />
      <Hero />
      <Expand />
      <Stats />
      <Services />
      <Studio />
      <Brilliance />
      <Process />
      <Gallery />
      <Testimonials />
      <Contact />
      <Footer />
    </>
  );
}
