import { describe, expect, it } from 'vitest';
import { DomainEvent } from '../../../src/shared-kernel/domain/DomainEvent';

class UserCreated extends DomainEvent {
  readonly eventName = 'user.created';
}

describe('DomainEvent', () => {
  it('captures occurredOn within the construction window', () => {
    const before = Date.now();
    const evt = new UserCreated('a');
    const after = Date.now();
    expect(evt.occurredOn.getTime()).toBeGreaterThanOrEqual(before);
    expect(evt.occurredOn.getTime()).toBeLessThanOrEqual(after);
  });
});
