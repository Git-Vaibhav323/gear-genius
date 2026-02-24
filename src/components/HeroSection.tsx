import { Gauge, Zap, Flag, ChevronRight } from "lucide-react";

interface HeroSectionProps {
  onStart: () => void;
}

const HeroSection = ({ onStart }: HeroSectionProps) => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      {/* Video Background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-30"
      >
        <source src="/landing.mp4" type="video/mp4" />
      </video>
      
      {/* Background layers */}
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute inset-0 carbon-fiber opacity-[0.03]" />
      
      {/* Dramatic red glow from top */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/8 rounded-full blur-[120px]" />
      
      {/* Racing stripes */}
      <div className="absolute top-0 left-[20%] w-[2px] h-full bg-gradient-to-b from-primary/20 via-primary/5 to-transparent" />
      <div className="absolute top-0 left-[calc(20%+6px)] w-[2px] h-full bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
      <div className="absolute top-0 right-[20%] w-[2px] h-full bg-gradient-to-b from-primary/20 via-primary/5 to-transparent" />
      <div className="absolute top-0 right-[calc(20%+6px)] w-[2px] h-full bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
      
      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background to-transparent" />

      {/* Tachometer decorative arc */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full border border-border/30 opacity-20" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-primary/10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full border border-primary/5" />

      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-primary/30 bg-primary/5 mb-8 animate-slide-up">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse-neon" />
          <span className="text-xs font-display font-semibold tracking-[0.2em] uppercase text-primary">Formula Student Engineering</span>
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-black tracking-tight mb-6 animate-slide-up leading-[0.9]" style={{ animationDelay: "0.1s" }}>
          <span className="text-foreground">GEAR RATIO</span>
          <br />
          <span className="text-primary glow-red-text">OPTIMIZER</span>
        </h1>

        {/* Decorative line */}
        <div className="flex items-center justify-center gap-3 mb-8 animate-slide-up" style={{ animationDelay: "0.15s" }}>
          <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-primary/50" />
          <div className="w-2 h-2 rotate-45 border border-primary/50" />
          <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-primary/50" />
        </div>

        {/* Subtitle */}
        <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto mb-12 animate-slide-up leading-relaxed" style={{ animationDelay: "0.2s" }}>
          Maximize acceleration. Respect traction limits. Simulate 0–75m sprints and find optimal shift points with precision engineering.
        </p>

        {/* CTA */}
        <button
          onClick={onStart}
          className="group inline-flex items-center gap-3 px-10 py-4 bg-primary text-primary-foreground font-display font-bold text-sm tracking-[0.15em] uppercase rounded glow-red hover:brightness-110 transition-all duration-300 animate-slide-up"
          style={{ animationDelay: "0.3s" }}
        >
          START ENGINE
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>

        {/* Stats bar */}
        <div className="flex flex-wrap justify-center gap-8 mt-20 animate-slide-up" style={{ animationDelay: "0.4s" }}>
          {[
            { icon: Gauge, label: "Tractive Effort", sublabel: "Analysis" },
            { icon: Zap, label: "Shift Point", sublabel: "Detection" },
            { icon: Flag, label: "0–75m Sprint", sublabel: "Simulation" },
          ].map(({ icon: Icon, label, sublabel }) => (
            <div key={label} className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded border border-border bg-card/50 flex items-center justify-center group-hover:border-primary/50 transition-colors">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div className="text-left">
                <div className="text-xs font-display font-semibold text-foreground tracking-wide">{label}</div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-[0.15em]">{sublabel}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
