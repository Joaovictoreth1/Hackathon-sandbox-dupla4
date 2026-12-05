import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { loginDesign, seniorPalette } from '../../packages/core-design-system/tokens';

let nextId = 0;

class DesignNode {
  id = String(++nextId);
  name = '';
  children: DesignNode[] = [];
  dimensions?: [number, number];
  characters?: string;
  actions?: { destinationId: string; type: string }[];

  appendChild(node: DesignNode) {
    this.insertChild(this.children.length, node);
  }

  insertChild(index: number, node: DesignNode) {
    const previous = this.children.indexOf(node);
    if (previous >= 0) this.children.splice(previous, 1);
    this.children.splice(index, 0, node);
  }

  resize(width: number, height: number) {
    this.dimensions = [width, height];
  }

  async setReactionsAsync(reactions: { actions: DesignNode['actions'] }[]) {
    this.actions = reactions[0].actions;
  }
}

function flatten(node: DesignNode): DesignNode[] {
  return [node, ...node.children.flatMap(flatten)];
}

it('generates both editable flows with the shared Senior Bank assets and login copy', async () => {
  const pages = [new DesignNode()];
  const colors: DesignNode[] = [];
  const typography: DesignNode[] = [];
  const component = jest.fn(() => new DesignNode());
  const createImage = jest.fn(() => ({ hash: 'partner-logo' }));
  const finished = jest.fn();
  const reportError = jest.fn();
  const figma = {
    currentPage: pages[0],
    createPage: () => { const node = new DesignNode(); pages.push(node); return node; },
    createPaintStyle: () => { const node = new DesignNode(); colors.push(node); return node; },
    createTextStyle: () => { const node = new DesignNode(); typography.push(node); return node; },
    createFrame: () => new DesignNode(),
    createText: () => new DesignNode(),
    createRectangle: () => new DesignNode(),
    createEllipse: () => new DesignNode(),
    createNodeFromSvg: () => new DesignNode(),
    createComponent: component,
    createImage,
    base64Decode: (value: string) => Buffer.from(value, 'base64'),
    loadFontAsync: async ({ family }: { family: string }) => {
      if (family !== 'Inter') throw new Error('Font unavailable');
    },
    setCurrentPageAsync: async () => {},
    viewport: { scrollAndZoomIntoView: () => {} },
    closePlugin: finished,
  };

  await runInNewContext(readFileSync(join(__dirname, 'code.js'), 'utf8'), { figma, console: { error: reportError } });

  expect(reportError).not.toHaveBeenCalled();
  expect(finished).toHaveBeenCalledWith('Senior Bank: design system e 14 telas criadas.');
  expect(pages.map(({ name }) => name)).toEqual(['Design System', 'Telas Android', 'Telas Web']);
  expect(component).toHaveBeenCalledTimes(8);
  expect(typography.length).toBeGreaterThan(0);
  expect(colors.map(({ name }) => name)).toEqual(Object.keys(seniorPalette).map(key => 'Senior Bank / ' + key));
  for (const [index, file] of ['portal-do-cartao.png', 'credsystem.png'].entries()) {
    expect(createImage).toHaveBeenNthCalledWith(index + 1, readFileSync(join(__dirname, '../../packages/core-design-system', file)));
  }
  for (const [index, page] of pages.slice(1).entries()) {
    expect(page.children.map(({ name }) => name)).toEqual([
      'Splash', 'Login', 'Login erro', 'Home', 'Home valores ocultos', 'Minha Conta', 'Meus Cartões',
    ]);
    const [splash, login, error, home, privateHome, account, cards] = page.children;
    const dimensions = index === 0 ? [412, 917] : [1440, 960];
    expect(page.children.every(node => JSON.stringify(node.dimensions) === JSON.stringify(dimensions))).toBe(true);
    expect(flatten(error).some(node => node.characters === loginDesign.invalidCredentials)).toBe(true);
    expect(splash.actions?.[0].destinationId).toBe(login.id);
    expect(flatten(login).flatMap(node => node.actions ?? []).some(action => action.destinationId === home.id)).toBe(true);
    const homeTargets = flatten(home).flatMap(node => node.actions ?? []).map(action => action.destinationId);
    expect(homeTargets).toEqual(expect.arrayContaining([privateHome.id, account.id, cards.id]));
  }
});
