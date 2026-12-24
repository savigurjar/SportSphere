const PageShell = ({ title, intro, children }) => (
  <div className="bg-[#081936] text-white min-h-screen">
    <div className="px-4 pt-32 pb-12 text-center bg-gradient-to-b from-[#030859] to-[#081936]">
      <h1 className="text-4xl md:text-6xl font-black uppercase">{title}</h1>
      <p className="mt-4 text-gray-300">{intro}</p>
    </div>
    <div className="max-w-6xl mx-auto px-4 pb-16 space-y-12">{children}</div>
  </div>
);

export default PageShell;
