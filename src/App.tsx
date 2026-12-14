import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import SelectedSystems from "./components/SelectedSystems";
import SystemsMatrix from "./components/SystemsMatrix";
import TechStack from "./components/TechStack";
import SectionRule from "./components/ui/SectionRule";
import Loader from "./components/Loader";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import CursorFollower from "./components/ui/CursorFollower";
import ParticleField from "./components/ui/ParticleField";
import IntroExperience from "./components/ui/IntroExperience";

export default function App() {
  return (
    <div className="custom-cursor-active relative min-h-screen overflow-x-hidden bg-void">
      <ParticleField />
      <IntroExperience />
      <CursorFollower />
      <Loader />
      <Navbar />
      <main>
        <Hero />
        <SectionRule label="Sheet 01 → 02" />
        <About />
        <SectionRule label="Sheet 02 → 03" />
        <Projects />
        <SectionRule label="Sheet 03 → 04" />
        <SelectedSystems />
        <SectionRule label="Sheet 04 → 05" />
        <SystemsMatrix />
        <SectionRule label="Sheet 05 → 06" />
        <SectionRule label="Sheet 06 → 07" />
        <TechStack />
        <SectionRule label="Sheet 07 → 08" />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
