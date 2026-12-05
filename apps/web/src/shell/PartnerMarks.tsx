const portalLogo = new URL('../../../../packages/core-design-system/portal-do-cartao.png', import.meta.url).href;
const credsystemLogo = new URL('../../../../packages/core-design-system/credsystem.png', import.meta.url).href;

export function PartnerMarks() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <img className="h-6 w-auto" width={249} height={73} src={portalLogo} alt="Portal do Cartão" />
      <span className="h-5 w-px bg-white/25" aria-hidden="true" />
      <img className="h-5 w-auto" width={150} height={44} src={credsystemLogo} alt="Credsystem" />
    </div>
  );
}
