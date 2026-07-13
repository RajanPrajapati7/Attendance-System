export default function Navbar({ title, subtitle }) {
  return (
    <header className="flex items-end justify-between mb-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-slate mt-1">{subtitle}</p>}
      </div>
    </header>
  );
}
