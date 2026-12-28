import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import ProjectGallery from "@/components/ProjectGallery";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";
import ParallaxController from "@/components/ParallaxController";

export default function HomePage() {
  return (
    <main id="konten">
      <ParallaxController />
      <Hero />
      <About />
      <Skills />
      <ProjectGallery />
      <Projects />
      <Experience />
      <Contact />
    </main>
  );
}
