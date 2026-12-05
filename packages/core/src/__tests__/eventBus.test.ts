import { createEventBus } from '../eventBus';

describe('createEventBus', () => {
  it('publica e desinscreve eventos tipados entre módulos sem acoplamento direto', () => {
    const bus = createEventBus();
    const received: string[] = [];

    const unsubscribe = bus.subscribe('module:loaded', ({ moduleId }) => {
      received.push(moduleId);
    });

    bus.publish('module:loaded', { moduleId: 'account' });
    unsubscribe();
    bus.publish('module:loaded', { moduleId: 'cards' });

    expect(received).toEqual(['account']);
  });
});
