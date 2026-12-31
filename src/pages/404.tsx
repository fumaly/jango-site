export const metadata = {
  title: 'Not found - Jango',
  description: 'The requested Jango route does not exist.',
};

const styles = `
  .j404 { min-height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; background: #07110c; color: #eef2e6; padding: 24px; font-family: Manrope, sans-serif; }
  .j404::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 76% 34%, rgba(214,255,92,.16), transparent 32%), radial-gradient(circle at 10% 80%, rgba(94,234,212,.08), transparent 28%); }
  .j404-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(214,255,92,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(214,255,92,.055) 1px, transparent 1px); background-size: 56px 56px; mask-image: linear-gradient(to bottom, black, transparent 88%); }
  .j404-card { position: relative; z-index: 1; width: min(760px, 100%); border: 1px solid rgba(238,242,230,.14); background: rgba(12,26,19,.9); padding: clamp(28px, 6vw, 64px); }
  .j404-label { display: block; margin: 0 0 28px; font-family: 'Geist Mono', monospace; font-size: 10px; letter-spacing: .2em; text-transform: uppercase; color: #d6ff5c; }
  .j404-code { margin: 0; font-family: 'Bricolage Grotesque', Manrope, sans-serif; font-size: clamp(7rem, 24vw, 13rem); font-weight: 500; line-height: .78; letter-spacing: -.09em; color: #fff; }
  .j404-text { margin: 36px 0 0; max-width: 520px; font-family: 'Geist Mono', monospace; font-size: 12px; font-weight: 300; line-height: 1.9; color: #92a294; }
  .j404-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 36px; }
  .j404-btn { display: inline-flex; align-items: center; gap: 10px; border: 1px solid #d6ff5c; background: #d6ff5c; color: #08120d; padding: 16px 22px; font-family: 'Geist Mono', monospace; font-size: 10px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; text-decoration: none; transition: background .2s ease; }
  .j404-btn:hover { background: #e6ff9b; }
  .j404-btn span { font-size: 14px; line-height: 1; }
  .j404-foot { display: flex; justify-content: space-between; gap: 12px; margin-top: 40px; padding-top: 16px; border-top: 1px solid rgba(238,242,230,.1); font-family: 'Geist Mono', monospace; font-size: 9px; letter-spacing: .16em; text-transform: uppercase; color: rgba(238,242,230,.3); }
`;

export default function NotFound() {
  return (
    <div class="j404">
      <div class="j404-grid" />
      <div class="j404-card">
        <span class="j404-label">[ ERR / ROUTE_NOT_FOUND ]</span>
        <h1 class="j404-code">404</h1>
        <p class="j404-text">
          The route did not match a page, a loader or an API handler. Check the
          URL, or return to the documentation index.
        </p>
        <div class="j404-actions">
          <a href="/" class="j404-btn">
            Back to runtime <span aria-hidden="true">-&gt;</span>
          </a>
        </div>
        <div class="j404-foot">
          <span>Jango / 0.4.0</span>
          <span>HTTP 404</span>
        </div>
      </div>
      <style>{styles}</style>
    </div>
  );
}
